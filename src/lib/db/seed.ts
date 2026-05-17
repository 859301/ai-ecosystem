// Seed script - Import mock data into database
import { initDb, upsertResource, getResourceCounts } from './database';
import { PROJECTS, AGENTS, MODELS, SKILLS } from '@/data';
import type { Resource } from '@/lib/db/types';

export function seedDatabase(): void {
  console.log('Seeding database...');
  
  initDb();
  
  let count = 0;
  
  // Import projects
  for (const p of PROJECTS) {
    const resource = normalizeResource(p, 'project');
    upsertResource(resource);
    count++;
  }
  
  // Import agents
  for (const a of AGENTS) {
    const resource = normalizeResource(a, 'agent');
    upsertResource(resource);
    count++;
  }
  
  // Import models
  for (const m of MODELS) {
    const resource = normalizeResource(m, 'model');
    upsertResource(resource);
    count++;
  }
  
  // Import skills
  for (const s of SKILLS) {
    const resource = normalizeResource(s, 'skill');
    upsertResource(resource);
    count++;
  }
  
  console.log(`Seeded ${count} resources`);
  
  // Log counts by type
  const counts = getResourceCounts();
  for (const c of counts) {
    console.log(`  ${c.type}: ${c.count}`);
  }
}

// Normalize mock resource to database schema
function normalizeResource(r: any, type: string): any {
  return {
    id: r.id,
    slug: r.slug,
    type,
    title: r.title,
    short_description: r.short_description || null,
    full_description: r.full_description || null,
    ai_summary_zh: r.ai_summary ? JSON.stringify({
      description_zh: r.ai_summary.description_zh || r.ai_summary.summary_cn || '',
      short_description_zh: r.ai_summary.short_description_zh || '',
      highlights: r.ai_summary.highlights || [],
      use_cases: r.ai_summary.use_cases || [],
      technical: r.ai_summary.technical || { stack: [], requirements: [], limitations: [] },
      deployment: r.ai_summary.deployment || { difficulty: 'medium', estimated_time: '', prerequisites: [], deployment_steps: [] },
      target_audience: r.ai_summary.target_audience || { personas: [], exclude_personas: [] },
      alternatives: r.ai_summary.alternatives || [],
      meta: r.ai_summary.meta || { title_zh: '', description_zh: '' }
    }) : null,
    short_description_zh: r.ai_summary?.short_description_zh || null,
    logo_url: r.logo_url || null,
    banner_url: r.banner_url || null,
    screenshots: r.screenshots ? JSON.stringify(r.screenshots) : null,
    category: r.category || 'General',
    sub_category: r.sub_category || null,
    tags: r.tags ? JSON.stringify(r.tags) : null,
    auto_tags: r.auto_tags ? JSON.stringify(r.auto_tags) : null,
    github_url: r.github_url || null,
    website_url: r.website_url || null,
    documentation_url: r.documentation_url || null,
    demo_url: r.demo_url || null,
    stars: r.stars || 0,
    forks: r.forks || 0,
    watchers: r.watchers || 0,
    issues: r.issues || 0,
    license: r.license || null,
    primary_language: r.primary_language || null,
    platforms: r.platforms ? JSON.stringify(r.platforms) : null,
    deployment_methods: r.deployment_methods ? JSON.stringify(r.deployment_methods) : null,
    pricing_model: r.pricing_model || 'open_source',
    trending_score: r.trending_score || 0,
    trending_weekly: r.trending_weekly || 0,
    trending_monthly: r.trending_monthly || 0,
    trending_rank: r.trending_rank || null,
    last_commit_at: r.last_commit_at || null,
    last_release_at: r.last_release_at || null,
    last_activity_at: r.last_activity_at || null,
    source: r.source || 'github',
    source_id: r.source_id || null,
    is_featured: r.is_featured ? 1 : 0,
    is_verified: r.is_verified ? 1 : 0,
    is_deprecated: r.is_deprecated ? 1 : 0,
    is_hidden: r.is_hidden ? 1 : 0
  };
}

// Run if executed directly
if (require.main === module) {
  seedDatabase();
}