"""
Crawler Scheduler

Manages crawler jobs and schedules.
"""

import asyncio
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Set
from enum import Enum

from .base import CrawlJob, SourceType


class ScheduleStatus(Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


@dataclass
class Schedule:
    """Crawler schedule configuration"""
    name: str
    source: SourceType
    job_type: str
    cron: str  # Simplified cron: "5m", "1h", "daily"
    enabled: bool = True
    last_run: Optional[datetime] = None
    next_run: Optional[datetime] = None
    consecutive_failures: int = 0


@dataclass
class ScheduledJob:
    """A scheduled crawl job with metadata"""
    schedule: Schedule
    job: CrawlJob
    status: ScheduleStatus = ScheduleStatus.PENDING
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    error: Optional[str] = None


class CrawlerScheduler:
    """
    Scheduler for managing crawler jobs.
    
    Simplified scheduling with intervals instead of full cron.
    """
    
    # Default intervals (in seconds)
    INTERVALS = {
        "5m": 5 * 60,
        "10m": 10 * 60,
        "15m": 15 * 60,
        "30m": 30 * 60,
        "1h": 60 * 60,
        "2h": 2 * 60 * 60,
        "6h": 6 * 60 * 60,
        "daily": 24 * 60 * 60,
    }
    
    def __init__(self):
        self._schedules: Dict[str, Schedule] = {}
        self._running_jobs: Set[str] = set()
        self._job_queue: asyncio.Queue = asyncio.Queue()
        self._worker_tasks: List[asyncio.Task] = []
        self._running = False
    
    def add_schedule(self, schedule: Schedule):
        """Add a crawl schedule"""
        self._schedules[schedule.name] = schedule
        self._update_next_run(schedule)
    
    def remove_schedule(self, name: str):
        """Remove a crawl schedule"""
        if name in self._schedules:
            del self._schedules[name]
    
    def get_schedule(self, name: str) -> Optional[Schedule]:
        """Get a schedule by name"""
        return self._schedules.get(name)
    
    def list_schedules(self) -> List[Schedule]:
        """List all schedules"""
        return list(self._schedules.values())
    
    def enable_schedule(self, name: str):
        """Enable a schedule"""
        if name in self._schedules:
            self._schedules[name].enabled = True
    
    def disable_schedule(self, name: str):
        """Disable a schedule"""
        if name in self._schedules:
            self._schedules[name].enabled = False
    
    def _update_next_run(self, schedule: Schedule):
        """Calculate next run time"""
        interval = self.INTERVALS.get(schedule.cron, 3600)
        
        if schedule.last_run:
            schedule.next_run = schedule.last_run + timedelta(seconds=interval)
        else:
            # First run: start soon
            schedule.next_run = datetime.utcnow() + timedelta(seconds=interval)
    
    async def start(self):
        """Start the scheduler"""
        self._running = True
        
        # Start worker
        self._worker_tasks.append(asyncio.create_task(self._scheduler_loop()))
        self._worker_tasks.append(asyncio.create_task(self._executor_loop()))
    
    async def stop(self):
        """Stop the scheduler"""
        self._running = False
        
        for task in self._worker_tasks:
            task.cancel()
        
        await asyncio.gather(*self._worker_tasks, return_exceptions=True)
        self._worker_tasks.clear()
    
    async def _scheduler_loop(self):
        """Main scheduler loop - checks and queues due jobs"""
        
        while self._running:
            now = datetime.utcnow()
            
            for name, schedule in self._schedules.items():
                if not schedule.enabled:
                    continue
                
                if schedule.name in self._running_jobs:
                    continue
                
                if schedule.next_run and now >= schedule.next_run:
                    # Queue the job
                    await self._job_queue.put((schedule, self._create_job(schedule)))
                    schedule.last_run = now
                    self._update_next_run(schedule)
            
            # Check every 10 seconds
            await asyncio.sleep(10)
    
    async def _executor_loop(self):
        """Executor loop - processes queued jobs"""
        
        while self._running:
            try:
                schedule, job = await asyncio.wait_for(
                    self._job_queue.get(),
                    timeout=1.0
                )
                
                # Run in background
                asyncio.create_task(self._run_job(schedule, job))
                
            except asyncio.TimeoutError:
                continue
    
    async def _run_job(self, schedule: Schedule, job: CrawlJob):
        """Execute a crawl job"""
        
        self._running_jobs.add(schedule.name)
        
        try:
            # This would call the actual crawler
            # For now, just mark as completed
            pass
            
        except Exception as e:
            schedule.consecutive_failures += 1
        finally:
            self._running_jobs.discard(schedule.name)
    
    def _create_job(self, schedule: Schedule) -> CrawlJob:
        """Create a CrawlJob from a Schedule"""
        return CrawlJob(
            source=schedule.source,
            job_type=schedule.job_type,
            url="",  # Would be set by crawler
            params={},
        )
    
    async def run_now(self, schedule_name: str) -> bool:
        """Manually trigger a schedule to run now"""
        
        schedule = self._schedules.get(schedule_name)
        if not schedule or not schedule.enabled:
            return False
        
        if schedule.name in self._running_jobs:
            return False
        
        job = self._create_job(schedule)
        await self._job_queue.put((schedule, job))
        schedule.last_run = datetime.utcnow()
        self._update_next_run(schedule)
        
        return True
    
    def get_status(self) -> Dict:
        """Get scheduler status"""
        return {
            "schedules": {
                name: {
                    "enabled": s.enabled,
                    "last_run": s.last_run.isoformat() if s.last_run else None,
                    "next_run": s.next_run.isoformat() if s.next_run else None,
                    "failures": s.consecutive_failures,
                    "running": name in self._running_jobs,
                }
                for name, s in self._schedules.items()
            },
            "queue_size": self._job_queue.qsize(),
            "running_count": len(self._running_jobs),
        }


# Default schedules
DEFAULT_SCHEDULES = [
    Schedule(
        name="github_trending",
        source=SourceType.GITHUB,
        job_type="trending",
        cron="5m",
    ),
    Schedule(
        name="huggingface_trending",
        source=SourceType.HUGGINGFACE,
        job_type="trending_models",
        cron="10m",
    ),
    Schedule(
        name="huggingface_gguf",
        source=SourceType.HUGGINGFACE,
        job_type="gguf_models",
        cron="2h",
    ),
]
