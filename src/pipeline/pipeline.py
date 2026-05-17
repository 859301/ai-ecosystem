"""
Ingestion Pipeline Orchestrator

Manages the complete data processing pipeline.
"""

import asyncio
import logging
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional, Type

from ..crawler.base import CrawlResult, CrawlJob
from .stages import (
    BaseStage,
    NormalizeStage,
    DedupStage,
    EnrichmentStage,
    QualityScoreStage,
    AutoTagStage,
    TrendingStage,
    DatabaseStage,
)


logger = logging.getLogger(__name__)


class PipelineStatus(Enum):
    IDLE = "idle"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


@dataclass
class PipelineConfig:
    """Pipeline configuration"""
    name: str = "ai_ecosystem_ingestion"
    version: str = "1.0.0"
    
    # Stage configuration
    enable_normalize: bool = True
    enable_dedup: bool = True
    enable_enrichment: bool = True
    enable_quality: bool = True
    enable_auto_tag: bool = True
    enable_trending: bool = True
    enable_database: bool = True
    
    # Parallelism
    max_workers: int = 10
    batch_size: int = 100
    
    # Error handling
    continue_on_error: bool = True
    max_errors: int = 100


@dataclass
class PipelineResult:
    """Result of pipeline execution"""
    status: PipelineStatus
    items_processed: int = 0
    items_inserted: int = 0
    items_skipped: int = 0
    items_updated: int = 0
    errors: List[str] = field(default_factory=list)
    duration_ms: int = 0


class IngestionPipeline:
    """
    Main ingestion pipeline orchestrator.
    
    Pipeline stages:
    1. Normalize - Convert raw data to Resource schema
    2. Dedup - Detect and handle duplicates
    3. Enrichment - AI-powered enrichment
    4. Quality Score - Calculate quality metrics
    5. Auto Tag - Automatic tag generation
    6. Trending - Calculate trending scores
    7. Database - Write to database
    """
    
    def __init__(self, config: Optional[PipelineConfig] = None):
        self.config = config or PipelineConfig()
        self._stages: List[BaseStage] = []
        self._setup_stages()
        self._status = PipelineStatus.IDLE
    
    def _setup_stages(self):
        """Initialize pipeline stages based on config"""
        
        if self.config.enable_normalize:
            self._stages.append(NormalizeStage())
        
        if self.config.enable_dedup:
            self._stages.append(DedupStage())
        
        if self.config.enable_enrichment:
            self._stages.append(EnrichmentStage())
        
        if self.config.enable_quality:
            self._stages.append(QualityScoreStage())
        
        if self.config.enable_auto_tag:
            self._stages.append(AutoTagStage())
        
        if self.config.enable_trending:
            self._stages.append(TrendingStage())
        
        if self.config.enable_database:
            self._stages.append(DatabaseStage())
    
    async def process_crawl_result(self, result: CrawlResult) -> PipelineResult:
        """Process a single crawl result through the pipeline"""
        
        start_time = datetime.utcnow()
        self._status = PipelineStatus.RUNNING
        
        pipeline_result = PipelineResult(status=PipelineStatus.RUNNING)
        
        for item in result.items:
            try:
                processed = await self._process_item(item)
                
                if processed:
                    pipeline_result.items_inserted += 1
                else:
                    pipeline_result.items_skipped += 1
                
                pipeline_result.items_processed += 1
                
            except Exception as e:
                logger.error(f"Error processing item: {e}")
                pipeline_result.errors.append(str(e))
                
                if not self.config.continue_on_error:
                    break
        
        # Calculate duration
        duration = datetime.utcnow() - start_time
        pipeline_result.duration_ms = int(duration.total_seconds() * 1000)
        
        if pipeline_result.errors:
            pipeline_result.status = PipelineStatus.FAILED
        else:
            pipeline_result.status = PipelineStatus.COMPLETED
        
        self._status = pipeline_result.status
        return pipeline_result
    
    async def process_batch(self, items: List[Dict[str, Any]]) -> PipelineResult:
        """Process a batch of raw items"""
        
        start_time = datetime.utcnow()
        self._status = PipelineStatus.RUNNING
        
        result = PipelineResult(status=PipelineStatus.RUNNING)
        
        # Process in batches
        for i in range(0, len(items), self.config.batch_size):
            batch = items[i:i + self.config.batch_size]
            
            # Process batch in parallel
            tasks = [self._process_item(item) for item in batch]
            batch_results = await asyncio.gather(*tasks, return_exceptions=True)
            
            for batch_result in batch_results:
                if isinstance(batch_result, Exception):
                    result.errors.append(str(batch_result))
                    continue
                
                if batch_result:
                    result.items_inserted += 1
                else:
                    result.items_skipped += 1
                
                result.items_processed += 1
        
        duration = datetime.utcnow() - start_time
        result.duration_ms = int(duration.total_seconds() * 1000)
        
        if len(result.errors) > self.config.max_errors:
            result.status = PipelineStatus.FAILED
        else:
            result.status = PipelineStatus.COMPLETED
        
        self._status = result.status
        return result
    
    async def _process_item(self, raw_item: Dict[str, Any]) -> bool:
        """
        Process a single item through all stages.
        
        Returns True if item was inserted/updated, False if skipped.
        """
        
        resource = raw_item.copy()
        
        for stage in self._stages:
            try:
                resource = await stage.process(resource)
                
                if resource is None:
                    # Stage signaled to skip this item
                    return False
                    
            except Exception as e:
                logger.error(f"Stage {stage.__class__.__name__} failed: {e}")
                raise
        
        return True
    
    def get_status(self) -> Dict[str, Any]:
        """Get pipeline status"""
        return {
            "status": self._status.value,
            "config": {
                "name": self.config.name,
                "version": self.config.version,
                "stages": len(self._stages),
            }
        }
