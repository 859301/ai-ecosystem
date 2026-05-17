"""
Pipeline Stages

Individual processing stages for the ingestion pipeline.
"""

import asyncio
import logging
from abc import ABC, abstractmethod
from datetime import datetime
from typing import Any, Dict, List, Optional

logger = logging.getLogger(__name__)


class BaseStage(ABC):
    """Abstract base class for pipeline stages"""
    
    name: str = "base"
    
    async def process(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Process a resource through this stage"""
        try:
            return await self._process(resource)
        except Exception as e:
            logger.error(f"Stage {self.name} error: {e}")
            raise
    
    @abstractmethod
    async def _process(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Stage-specific processing logic"""
        pass


class NormalizeStage(BaseStage):
    """
    Normalize raw data to standard Resource schema.
    
    Handles different source formats and converts to unified structure.
    """
    
    name = "normalize"
    
    # Source-specific normalizers
    NORMALIZERS = {
        "github": "_normalize_github",
        "huggingface": "_normalize_huggingface",
        "openclaw": "_normalize_openclaw",
        "mcp": "_normalize_mcp",
    }
    
    async def _process(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize resource based on source type"""
        
        source = resource.get("source", "unknown")
        normalizer_name = self.NORMALIZERS.get(source)
        
        if normalizer_name:
            normalizer = getattr(self, normalizer_name)
            return await normalizer(resource)
        
        # Default: assume already normalized
        return resource
    
    async def _normalize_github(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize GitHub data"""
        
        data = resource.get("source_data", resource)
        
        # Generate slug
        full_name = data.get("full_name", "")
        slug = full_name.replace("/", "-").lower()
        
        # Infer type
        resource_type = self._infer_type(data)
        
        return {
            **resource,
            "id": f"github-{data.get('id')}",
            "slug": slug,
            "type": resource_type,
            "title": data.get("name", ""),
            "short_description": (data.get("description") or "")[:200],
            "description": data.get("description", ""),
            "github_url": data.get("html_url"),
            "website_url": data.get("homepage"),
            "stars": data.get("stargazers_count", 0),
            "forks": data.get("forks_count", 0),
            "primary_language": data.get("language"),
            "tags": data.get("topics", []),
            "license": data.get("license", {}).get("spdx_id"),
            "is_fork": data.get("fork", False),
            "is_archived": data.get("archived", False),
            "created_at": data.get("created_at"),
            "updated_at": data.get("updated_at"),
            "last_commit": data.get("pushed_at"),
        }
    
    async def _normalize_huggingface(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize HuggingFace data"""
        
        data = resource.get("source_data", resource)
        model_id = data.get("id", data.get("model_id", ""))
        
        return {
            **resource,
            "id": f"hf-{model_id.replace('/', '-')}",
            "slug": model_id.replace("/", "-").lower(),
            "type": "model",
            "title": model_id.split("/")[-1] if "/" in model_id else model_id,
            "short_description": (data.get("description") or "")[:200],
            "website_url": f"https://huggingface.co/{model_id}",
            "stars": data.get("likes", 0),
            "downloads": data.get("downloads", 0),
            "tags": data.get("tags", []),
            "pipeline_tag": data.get("pipeline_tag"),
            "author": data.get("author"),
            "created_at": data.get("created_at"),
            "updated_at": data.get("last_modified"),
        }
    
    async def _normalize_openclaw(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize OpenClaw data"""
        
        data = resource.get("source_data", resource)
        
        return {
            **resource,
            "id": f"openclaw-{data.get('id')}",
            "slug": data.get("name", "").lower().replace(" ", "-"),
            "type": "skill",
            "title": data.get("name"),
            "short_description": (data.get("description") or "")[:200],
            "website_url": data.get("source_url"),
            "tags": data.get("tags", []),
            "author": data.get("author"),
            "version": data.get("version"),
        }
    
    async def _normalize_mcp(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize MCP data"""
        
        data = resource.get("source_data", resource)
        
        return {
            **resource,
            "id": f"mcp-{data.get('id')}",
            "slug": data.get("name", "").lower().replace(" ", "-"),
            "type": "mcp_tool",
            "title": data.get("name"),
            "short_description": (data.get("description") or "")[:200],
            "website_url": data.get("homepage"),
            "tags": data.get("categories", []),
        }
    
    def _infer_type(self, data: Dict[str, Any]) -> str:
        """Infer resource type from GitHub data"""
        
        topics = [t.lower() for t in data.get("topics", [])]
        name = data.get("name", "").lower()
        desc = (data.get("description") or "").lower()
        
        agent_keywords = ["agent", "gpt", "llm", "assistant", "autonomous", "multi-agent"]
        if any(k in topics or k in name or k in desc for k in agent_keywords):
            if any(k in topics for k in ["langchain", "autogen", "crewai", "llamaindex"]):
                return "agent"
            return "agent"
        
        tool_keywords = ["cli", "sdk", "api", "tool", "utility"]
        if any(k in topics for k in tool_keywords):
            return "tool"
        
        return "project"


class DedupStage(BaseStage):
    """
    Deduplication stage.
    
    Detects duplicate resources based on:
    - Exact match (source + source_id)
    - Fork relationships
    - Website duplicates
    - Content similarity
    """
    
    name = "dedup"
    
    async def _process(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Check for duplicates and mark resource accordingly"""
        
        source = resource.get("source")
        source_id = resource.get("source_id")
        
        if not source or not source_id:
            return resource
        
        # Check for exact duplicate (would query DB in real implementation)
        # For now, just add dedup metadata
        resource["_dedup_checked"] = True
        resource["_dedup_result"] = "new"  # new | duplicate | fork | merge
        
        return resource


class EnrichmentStage(BaseStage):
    """
    AI Enrichment stage.
    
    Generates:
    - Chinese summary
    - Core highlights
    - Use cases
    - Tech stack
    - Difficulty level
    - Recommended audience
    """
    
    name = "enrichment"
    
    async def _process(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Enrich resource with AI-generated metadata"""
        
        # Skip if already enriched
        if resource.get("ai_summary"):
            return resource
        
        # In real implementation, this would call LLM
        # For now, generate placeholder
        resource["ai_summary"] = {
            "summary_cn": f"{resource.get('title', 'Unknown')} 是一个优质的AI资源。",
            "highlights": [
                "功能强大",
                "易于使用",
                "社区活跃",
            ],
            "use_cases": ["开发", "研究"],
            "tech_stack": [],
            "difficulty": "medium",
            "recommended_for": ["开发者"],
            "enriched_at": datetime.utcnow().isoformat(),
        }
        
        return resource


class QualityScoreStage(BaseStage):
    """
    Quality Score calculation stage.
    
    Calculates quality based on:
    - Activity (commit frequency, issue response)
    - Community (stars, forks, contributors)
    - Documentation (README, docs)
    - Freshness (last update time)
    """
    
    name = "quality_score"
    
    async def _process(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate quality score"""
        
        # Skip if already scored
        if resource.get("quality_score") is not None:
            return resource
        
        stars = resource.get("stars", 0)
        forks = resource.get("forks", 0)
        is_fork = resource.get("is_fork", False)
        is_archived = resource.get("is_archived", False)
        
        # Simple quality heuristic
        score = 50.0  # Base score
        
        # Stars factor (log scale)
        if stars > 0:
            score += min(25, stars ** 0.2 * 10)
        
        # Fork penalty
        if is_fork:
            score *= 0.8
        
        # Archive penalty
        if is_archived:
            score *= 0.5
        
        # Freshness bonus (if recently updated)
        updated_at = resource.get("updated_at")
        if updated_at:
            if isinstance(updated_at, str):
                updated_at = datetime.fromisoformat(updated_at.replace("Z", "+00:00"))
            days_since_update = (datetime.utcnow() - updated_at).days
            if days_since_update < 30:
                score += 10
        
        resource["quality_score"] = min(100, max(0, score))
        resource["quality_calculated_at"] = datetime.utcnow().isoformat()
        
        return resource


class AutoTagStage(BaseStage):
    """
    Automatic tag generation stage.
    
    Infers tags based on:
    - Title keywords
    - Description
    - Type
    - Tech stack
    """
    
    name = "auto_tag"
    
    # Tag inference rules
    TAG_KEYWORDS = {
        "llm": ["llm", "gpt", "claude", "gemini", "openai", "anthropic", "language model"],
        "agent": ["agent", "autonomous", "multi-agent", "crew", "team", "agentic"],
        "rag": ["rag", "retrieval", "vector", "embedding", "chroma", "pinecone"],
        "embedding": ["embedding", "vector", "similarity", "chroma"],
        "tts": ["tts", "speech", "audio", "voice"],
        "vision": ["vision", "image", "clip", "visual"],
        "code": ["code", "coding", "programming", "swe-bench"],
        "local": ["local", "ollama", "lmstudio", "llama.cpp", "on-premise"],
        "api": ["api", "rest", "endpoint", "openapi"],
        "open-source": ["apache", "mit", "gpl", "open source", "oss"],
    }
    
    async def _process(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Generate automatic tags"""
        
        existing_tags = set(resource.get("tags", []))
        auto_tags = set(existing_tags)
        
        title = resource.get("title", "").lower()
        desc = resource.get("description", "").lower()
        combined = f"{title} {desc}"
        
        # Match keywords to tags
        for tag, keywords in self.TAG_KEYWORDS.items():
            if tag in existing_tags:
                continue
            for keyword in keywords:
                if keyword in combined:
                    auto_tags.add(tag)
                    break
        
        resource["auto_tags"] = list(auto_tags)
        resource["tag_inference_complete"] = True
        
        return resource


class TrendingStage(BaseStage):
    """
    Trending score calculation stage.
    
    Calculates based on:
    - Base popularity (stars, forks)
    - Velocity (growth rate)
    - Recency (time decay)
    - Quality factor
    """
    
    name = "trending"
    
    async def _process(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate trending score"""
        
        stars = resource.get("stars", 0)
        forks = resource.get("forks", 0)
        quality_score = resource.get("quality_score", 50)
        
        # Base score (log scale)
        base_score = (stars ** 0.3 + forks ** 0.2) * 10
        
        # Quality factor
        quality_factor = quality_score / 100
        
        # Calculate trending
        trending_score = base_score * quality_factor
        
        resource["trending_score"] = min(100, trending_score)
        resource["trending_calculated_at"] = datetime.utcnow().isoformat()
        
        return resource


class DatabaseStage(BaseStage):
    """
    Database write stage.
    
    Writes or updates resource in database.
    """
    
    name = "database"
    
    async def _process(self, resource: Dict[str, Any]) -> Dict[str, Any]:
        """Write resource to database"""
        
        # Remove internal fields
        db_resource = {k: v for k, v in resource.items() if not k.startswith("_")}
        
        # Add metadata
        db_resource["indexed_at"] = datetime.utcnow().isoformat()
        
        # In real implementation, would upsert to database
        # For now, just return
        resource["_database_write"] = True
        resource["_db_id"] = db_resource.get("id")
        
        return resource
