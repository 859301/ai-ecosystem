"""
Base Crawler Classes

Abstract base class and common types for all crawlers.
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional
import asyncio
import time


class SourceType(Enum):
    GITHUB = "github"
    HUGGINGFACE = "huggingface"
    OPENCLAW = "openclaw"
    MCP = "mcp"
    REDDIT = "reddit"
    AWESOME = "awesome"


class CrawlerStatus(Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    RATE_LIMITED = "rate_limited"


@dataclass
class CrawlJob:
    """A single crawl job"""
    source: SourceType
    job_type: str  # e.g., "trending", "full_sync", "incremental"
    url: str
    params: Dict[str, Any] = field(default_factory=dict)
    priority: int = 0  # 0 = highest
    created_at: datetime = field(default_factory=datetime.utcnow)
    retry_count: int = 0
    max_retries: int = 3


@dataclass
class CrawlResult:
    """Result of a crawl operation"""
    job: CrawlJob
    status: CrawlerStatus
    items: List[Dict[str, Any]] = field(default_factory=list)
    error: Optional[str] = None
    rate_limit_remaining: Optional[int] = None
    rate_limit_reset: Optional[datetime] = None
    items_count: int = 0
    duration_ms: int = 0
    
    @property
    def success(self) -> bool:
        return self.status == CrawlerStatus.COMPLETED


class BaseCrawler(ABC):
    """
    Abstract base class for all crawlers.
    
    All crawlers must implement:
    - fetch(): Fetch data from source
    - normalize(): Normalize raw data to Resource format
    """
    
    # Rate limiting
    requests_per_hour: int = 1000
    burst_limit: int = 50
    
    # Retry configuration
    max_retries: int = 3
    retry_delays: List[float] = [1, 4, 16]  # seconds
    
    def __init__(self):
        self._rate_limiter = TokenBucket(
            capacity=self.requests_per_hour,
            refill_rate=self.requests_per_hour / 3600,
        )
        self._semaphore = asyncio.Semaphore(self.burst_limit)
    
    @abstractmethod
    async def fetch(self, job: CrawlJob) -> List[Dict[str, Any]]:
        """Fetch raw data from the source"""
        pass
    
    @abstractmethod
    def normalize(self, raw_data: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize raw data to Resource schema"""
        pass
    
    async def crawl(self, job: CrawlJob) -> CrawlResult:
        """
        Main crawl method with rate limiting, retries, and error handling.
        """
        start_time = time.time()
        
        for attempt in range(self.max_retries + 1):
            try:
                # Acquire rate limit token
                await self._acquire_rate_limit()
                
                async with self._semaphore:
                    # Perform fetch
                    items = await self.fetch(job)
                
                # Success
                duration_ms = int((time.time() - start_time) * 1000)
                return CrawlResult(
                    job=job,
                    status=CrawlerStatus.COMPLETED,
                    items=items,
                    items_count=len(items),
                    duration_ms=duration_ms,
                )
                
            except RateLimitError as e:
                if attempt < self.max_retries:
                    await asyncio.sleep(e.retry_after)
                    continue
                return CrawlResult(
                    job=job,
                    status=CrawlerStatus.RATE_LIMITED,
                    error=f"Rate limited: {e.retry_after}s",
                )
                
            except Exception as e:
                if attempt < self.max_retries:
                    delay = self.retry_delays[min(attempt, len(self.retry_delays) - 1)]
                    await asyncio.sleep(delay)
                    continue
                    
                duration_ms = int((time.time() - start_time) * 1000)
                return CrawlResult(
                    job=job,
                    status=CrawlerStatus.FAILED,
                    error=str(e),
                    duration_ms=duration_ms,
                )
        
        return CrawlResult(
            job=job,
            status=CrawlerStatus.FAILED,
            error="Max retries exceeded",
        )
    
    async def _acquire_rate_limit(self):
        """Acquire rate limit token with blocking wait"""
        while True:
            if self._rate_limiter.try_acquire():
                return
            # Wait for refill
            wait_time = self._rate_limiter.time_to_fill()
            await asyncio.sleep(min(wait_time, 1))


class TokenBucket:
    """Token bucket rate limiter"""
    
    def __init__(self, capacity: int, refill_rate: float):
        self.capacity = capacity
        self.tokens = capacity
        self.refill_rate = refill_rate
        self.last_refill = time.time()
    
    def try_acquire(self, tokens: int = 1) -> bool:
        self._refill()
        if self.tokens >= tokens:
            self.tokens -= tokens
            return True
        return False
    
    def _refill(self):
        now = time.time()
        elapsed = now - self.last_refill
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_rate)
        self.last_refill = now
    
    def time_to_fill(self) -> float:
        needed = self.capacity - self.tokens
        return needed / self.refill_rate if self.refill_rate > 0 else float('inf')


class RateLimitError(Exception):
    """Raised when rate limited"""
    def __init__(self, retry_after: int):
        self.retry_after = retry_after
        super().__init__(f"Rate limited, retry after {retry_after}s")
