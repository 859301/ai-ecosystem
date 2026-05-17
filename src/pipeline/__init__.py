"""
AI Ecosystem Ingestion Pipeline

Unified pipeline: Crawl → Normalize → Dedup → Enrich → Quality → Tags → Trending → DB
"""

from .pipeline import IngestionPipeline, PipelineConfig
from .stages import (
    NormalizeStage,
    DedupStage,
    EnrichmentStage,
    QualityScoreStage,
    AutoTagStage,
    TrendingStage,
    DatabaseStage,
)

__all__ = [
    "IngestionPipeline",
    "PipelineConfig",
    "NormalizeStage",
    "DedupStage",
    "EnrichmentStage",
    "QualityScoreStage",
    "AutoTagStage",
    "TrendingStage",
    "DatabaseStage",
]
