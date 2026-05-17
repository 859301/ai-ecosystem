"""
GitHub Crawler

Crawls GitHub Trending, repositories by topic, and search results.
"""

import asyncio
import os
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from .base import BaseCrawler, CrawlJob, CrawlerStatus, RateLimitError, SourceType

import httpx


class GitHubCrawler(BaseCrawler):
    """
    GitHub API crawler with rate limiting and retry.
    
    Endpoints:
    - /search/repositories - Search repositories
    - /repos/{owner}/{repo} - Get repo details
    """
    
    BASE_URL = "https://api.github.com"
    requests_per_hour = 5000
    burst_limit = 100
    
    def __init__(self, token: Optional[str] = None):
        super().__init__()
        self.token = token or os.getenv("GITHUB_API_TOKEN")
        self.client = httpx.AsyncClient(
            base_url=self.BASE_URL,
            headers=self._build_headers(),
            timeout=30.0,
        )
    
    def _build_headers(self) -> Dict[str, str]:
        headers = {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
        }
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        return headers
    
    async def close(self):
        await self.client.aclose()
    
    async def fetch(self, job: CrawlJob) -> List[Dict[str, Any]]:
        """Fetch repositories from GitHub API"""
        
        if job.job_type == "trending":
            return await self.fetch_trending(job)
        elif job.job_type == "search":
            return await self.search_repos(job)
        elif job.job_type == "repo_details":
            return await self.fetch_repo_details(job)
        else:
            raise ValueError(f"Unknown job type: {job.job_type}")
    
    async def fetch_trending(self, job: CrawlJob) -> List[Dict[str, Any]]:
        """
        Fetch GitHub trending repositories.
        
        Query params:
        - q: search query
        - sort: stars, updated, etc.
        - per_page: max 100
        """
        
        params = job.params.copy()
        params.setdefault("per_page", 100)
        params.setdefault("sort", "stars")
        
        # Build query for AI/ML related repos
        if "q" not in params:
            params["q"] = "stars:>100 pushed:>2024-01-01"
            # Add topic filter if specified
            if "topic" in params:
                params["q"] += f" topic:{params['topic']}"
        
        response = await self.client.get("/search/repositories", params=params)
        
        self._check_rate_limit(response)
        
        if response.status_code != 200:
            raise Exception(f"GitHub API error: {response.status_code} {response.text}")
        
        data = response.json()
        return data.get("items", [])
    
    async def search_repos(self, job: CrawlJob) -> List[Dict[str, Any]]:
        """Search repositories by query"""
        
        params = job.params.copy()
        params.setdefault("per_page", 100)
        
        response = await self.client.get("/search/repositories", params=params)
        
        self._check_rate_limit(response)
        
        if response.status_code != 200:
            raise Exception(f"GitHub API error: {response.status_code}")
        
        data = response.json()
        return data.get("items", [])
    
    async def fetch_repo_details(self, job: CrawlJob) -> List[Dict[str, Any]]:
        """Fetch detailed info for a specific repo"""
        
        owner, repo = job.params["full_name"].split("/")
        response = await self.client.get(f"/repos/{owner}/{repo}")
        
        self._check_rate_limit(response)
        
        if response.status_code == 200:
            return [response.json()]
        return []
    
    def _check_rate_limit(self, response: httpx.Response):
        """Check and raise rate limit error if needed"""
        remaining = response.headers.get("X-RateLimit-Remaining")
        reset = response.headers.get("X-RateLimit-Reset")
        
        if remaining and int(remaining) == 0:
            reset_time = int(reset) if reset else 3600
            retry_after = reset_time - int(datetime.utcnow().timestamp())
            raise RateLimitError(max(retry_after, 60))
    
    def normalize(self, raw_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Normalize GitHub repository data to Resource schema.
        """
        
        # Generate slug from full_name
        slug = raw_data.get("full_name", "").replace("/", "-").lower()
        
        # Infer resource type from topics and description
        resource_type = self._infer_type(raw_data)
        
        return {
            # Identity
            "id": f"github-{raw_data.get('id')}",
            "slug": slug,
            "type": resource_type,
            
            # Basic info
            "title": raw_data.get("name", ""),
            "short_description": raw_data.get("description", "")[:200],
            "description": raw_data.get("description", ""),
            
            # External links
            "github_url": raw_data.get("html_url"),
            "website_url": raw_data.get("homepage"),
            
            # Statistics
            "stars": raw_data.get("stargazers_count", 0),
            "forks": raw_data.get("forks_count", 0),
            
            # Timestamps
            "created_at": raw_data.get("created_at"),
            "updated_at": raw_data.get("updated_at"),
            "last_commit": raw_data.get("pushed_at"),
            
            # Metadata
            "primary_language": raw_data.get("language"),
            "tags": raw_data.get("topics", []),
            "license": raw_data.get("license", {}).get("spdx_id"),
            
            # Status
            "is_fork": raw_data.get("fork", False),
            "is_archived": raw_data.get("archived", False),
            "is_featured": raw_data.get("stargazers_count", 0) > 10000,
            
            # Source tracking
            "source": "github",
            "source_id": raw_data.get("full_name"),
            "source_data": raw_data,  # Raw snapshot for reference
            
            # AI-specific fields
            "ai_summary": None,  # To be filled by enrichment
            "quality_score": None,
            "trending_score": 0,
        }
    
    def _infer_type(self, data: Dict[str, Any]) -> str:
        """Infer resource type from GitHub data"""
        
        topics = [t.lower() for t in data.get("topics", [])]
        name = data.get("name", "").lower()
        desc = (data.get("description") or "").lower()
        
        # AI Agent keywords
        agent_keywords = ["agent", "gpt", "llm", "assistant", "autonomous", "multi-agent"]
        if any(k in topics or k in name or k in desc for k in agent_keywords):
            if "framework" in topics or "framework" in desc:
                return "agent"
            if any(k in topics for k in ["langchain", "autogen", "crewai", "llamaindex"]):
                return "agent"
        
        # Tool keywords
        tool_keywords = ["cli", "sdk", "api", "tool", "utility", "wrapper"]
        if any(k in topics for k in tool_keywords):
            return "tool"
        
        # Model keywords (usually not on GitHub, but check anyway)
        model_keywords = ["model", "llm", "weights"]
        if any(k in topics for k in model_keywords) and "training" not in topics:
            return "model"
        
        # Default to project
        return "project"


class GitHubTrendingCrawler(GitHubCrawler):
    """Specialized crawler for GitHub Trending"""
    
    TRENDING_QUERIES = {
        "ai_agents": {
            "q": "stars:>500 topic:AI topic:artificial-intelligence pushed:>2024-01-01",
            "sort": "stars",
            "topic": "AI",
        },
        "llm": {
            "q": "stars:>1000 LLM OR GPT OR language-model pushed:>2024-01-01",
            "sort": "stars",
        },
        "embedding": {
            "q": "stars:>100 embedding OR vector pushed:>2024-01-01",
            "sort": "stars",
        },
        "rag": {
            "q": "stars:>500 RAG OR retrieval pushed:>2024-01-01",
            "sort": "stars",
        },
    }
    
    async def crawl_trending(self, category: str = "ai_agents") -> List[Dict[str, Any]]:
        """Crawl trending repos for a category"""
        
        query_params = self.TRENDING_QUERIES.get(category, self.TRENDING_QUERIES["ai_agents"])
        
        job = CrawlJob(
            source=SourceType.GITHUB,
            job_type="trending",
            url="/search/repositories",
            params=query_params,
        )
        
        result = await self.crawl(job)
        
        if result.success:
            return result.items
        return []
