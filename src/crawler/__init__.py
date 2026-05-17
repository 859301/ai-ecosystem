"""
AI Ecosystem Crawler Module

Unified crawler infrastructure for:
- GitHub Trending
- HuggingFace Models/Spaces
- OpenClaw Skills
- MCP Registry
"""

from .base import BaseCrawler, CrawlResult, CrawlJob
from .github import GitHubCrawler
from .huggingface import HuggingFaceCrawler
from .scheduler import CrawlerScheduler

__all__ = [
    "BaseCrawler",
    "CrawlResult",
    "CrawlJob",
    "GitHubCrawler",
    "HuggingFaceCrawler",
    "CrawlerScheduler",
]
