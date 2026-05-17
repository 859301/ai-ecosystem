"""
HuggingFace Crawler

Crawls HuggingFace for models, spaces, and datasets.
"""

import os
from datetime import datetime
from typing import Any, Dict, List, Optional

import httpx

from .base import BaseCrawler, CrawlJob, CrawlerStatus, RateLimitError, SourceType


class HuggingFaceCrawler(BaseCrawler):
    """
    HuggingFace API crawler.
    
    Endpoints:
    - /api/models - List models
    - /api/spaces - List spaces
    - /api/models/{model_id} - Model details
    """
    
    BASE_URL = "https://huggingface.co"
    requests_per_hour = 100
    burst_limit = 30
    
    def __init__(self, token: Optional[str] = None):
        super().__init__()
        self.token = token or os.getenv("HF_API_TOKEN")
        self.client = httpx.AsyncClient(
            base_url=self.BASE_URL,
            headers=self._build_headers(),
            timeout=30.0,
        )
    
    def _build_headers(self) -> Dict[str, str]:
        headers = {"User-Agent": "AI-Ecosystem-Crawler/1.0"}
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        return headers
    
    async def close(self):
        await self.client.aclose()
    
    async def fetch(self, job: CrawlJob) -> List[Dict[str, Any]]:
        """Fetch data from HuggingFace API"""
        
        if job.job_type == "trending_models":
            return await self.fetch_trending_models(job)
        elif job.job_type == "trending_spaces":
            return await self.fetch_trending_spaces(job)
        elif job.job_type == "gguf_models":
            return await self.fetch_gguf_models(job)
        elif job.job_type == "model_details":
            return await self.fetch_model_details(job)
        else:
            raise ValueError(f"Unknown job type: {job.job_type}")
    
    async def fetch_trending_models(self, job: CrawlJob) -> List[Dict[str, Any]]:
        """Fetch trending models"""
        
        params = job.params.copy()
        params.setdefault("sort", "trending")
        params.setdefault("direction", -1)
        params.setdefault("limit", 100)
        
        response = await self.client.get("/api/models", params=params)
        
        self._check_rate_limit(response)
        
        if response.status_code != 200:
            raise Exception(f"HuggingFace API error: {response.status_code}")
        
        return response.json()
    
    async def fetch_trending_spaces(self, job: CrawlJob) -> List[Dict[str, Any]]:
        """Fetch trending spaces"""
        
        params = job.params.copy()
        params.setdefault("sort", "trending")
        params.setdefault("direction", -1)
        params.setdefault("limit", 100)
        
        response = await self.client.get("/api/spaces", params=params)
        
        self._check_rate_limit(response)
        
        if response.status_code != 200:
            raise Exception(f"HuggingFace API error: {response.status_code}")
        
        return response.json()
    
    async def fetch_gguf_models(self, job: CrawlJob) -> List[Dict[str, Any]]:
        """Fetch GGUF quantized models"""
        
        params = {
            "filter": "gguf",
            "sort": "downloads",
            "direction": -1,
            "limit": job.params.get("limit", 100),
        }
        
        response = await self.client.get("/api/models", params=params)
        
        self._check_rate_limit(response)
        
        if response.status_code != 200:
            raise Exception(f"HuggingFace API error: {response.status_code}")
        
        return response.json()
    
    async def fetch_model_details(self, job: CrawlJob) -> List[Dict[str, Any]]:
        """Fetch detailed info for a specific model"""
        
        model_id = job.params["model_id"]
        response = await self.client.get(f"/api/models/{model_id}")
        
        self._check_rate_limit(response)
        
        if response.status_code == 200:
            return [response.json()]
        return []
    
    def _check_rate_limit(self, response: httpx.Response):
        """Check rate limit from response headers"""
        # HuggingFace uses different rate limit headers
        pass  # HF doesn't return explicit rate limit in headers typically
    
    def normalize(self, raw_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Normalize HuggingFace model data to Resource schema.
        """
        
        model_id = raw_data.get("id", "")
        
        return {
            # Identity
            "id": f"hf-{model_id.replace('/', '-')}",
            "slug": model_id.replace("/", "-").lower(),
            "type": "model",
            
            # Basic info
            "title": raw_data.get("id", "").split("/")[-1],
            "short_description": raw_data.get("model_id", "")[:200],
            "description": raw_data.get("card_data", {}).get("base_model", ""),
            
            # External links
            "github_url": None,
            "website_url": f"https://huggingface.co/{model_id}",
            
            # Statistics
            "stars": raw_data.get("likes", 0),
            "forks": raw_data.get("downloads", 0),  # Using downloads as proxy
            "downloads": raw_data.get("downloads", 0),
            
            # Timestamps
            "created_at": raw_data.get("created_at"),
            "updated_at": raw_data.get("last_modified"),
            
            # Metadata
            "tags": raw_data.get("tags", []),
            "pipeline_tag": raw_data.get("pipeline_tag"),
            "author": raw_data.get("author"),
            "sha": raw_data.get("sha"),
            
            # Model-specific
            "quantization": self._infer_quantization(raw_data),
            "context_length": self._infer_context_length(raw_data),
            
            # Status
            "is_featured": raw_data.get("downloads", 0) > 100000,
            
            # Source tracking
            "source": "huggingface",
            "source_id": model_id,
            "source_data": raw_data,
            
            # AI-specific
            "ai_summary": None,
            "quality_score": None,
            "trending_score": 0,
        }
    
    def _infer_quantization(self, data: Dict[str, Any]) -> Optional[str]:
        """Infer quantization from model ID or tags"""
        model_id = data.get("id", "").lower()
        tags = data.get("tags", [])
        
        quantizations = ["4bit", "8bit", "16bit", "q4", "q8", "q16", "gguf", "GPTQ", "AWQ"]
        
        for tag in tags:
            tag_lower = tag.lower()
            for q in quantizations:
                if q.lower() in tag_lower:
                    return q
        
        return None
    
    def _infer_context_length(self, data: Dict[str, Any]) -> Optional[int]:
        """Infer context length from model ID or config"""
        model_id = data.get("id", "").lower()
        
        # Common context lengths
        lengths = {
            "8k": 8192,
            "16k": 16384,
            "32k": 32768,
            "128k": 131072,
            "200k": 204800,
        }
        
        for name, length in lengths.items():
            if name in model_id:
                return length
        
        return None


class HuggingFaceSpaceCrawler(HuggingFaceCrawler):
    """Specialized crawler for HuggingFace Spaces"""
    
    def normalize(self, raw_data: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize Space data"""
        
        space_id = raw_data.get("id", "")
        
        return {
            # Identity
            "id": f"hf-space-{space_id.replace('/', '-')}",
            "slug": space_id.replace("/", "-").lower(),
            "type": "space",
            
            # Basic info
            "title": raw_data.get("id", "").split("/")[-1],
            "short_description": raw_data.get("description", "")[:200],
            "description": raw_data.get("description", ""),
            
            # External links
            "github_url": raw_data.get("repo_url"),
            "website_url": f"https://huggingface.co/spaces/{space_id}",
            
            # Statistics
            "stars": raw_data.get("likes", 0),
            "likes": raw_data.get("likes", 0),
            
            # Timestamps
            "created_at": raw_data.get("created_at"),
            "updated_at": raw_data.get("last_modified"),
            
            # Metadata
            "author": raw_data.get("author"),
            "sdk": raw_data.get("sdk", "").lower(),
            
            # Status
            "is_featured": raw_data.get("likes", 0) > 1000,
            
            # Source
            "source": "huggingface",
            "source_id": space_id,
            "source_data": raw_data,
            
            # AI-specific
            "ai_summary": None,
            "quality_score": None,
            "trending_score": 0,
        }
