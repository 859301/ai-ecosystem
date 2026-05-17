import { NextRequest, NextResponse } from "next/server";
import { initDb, upsertResource, getResourceCounts } from "@/lib/db/database";
import { PROJECTS, AGENTS, MODELS, SKILLS } from "@/data";

// Simple seed endpoint to populate database
let seeded = false;

export async function POST(request: NextRequest) {
  if (seeded) {
    return NextResponse.json({ message: "Already seeded", counts: getResourceCounts() });
  }
  
  try {
    initDb();
    
    let count = 0;
    
    const normalize = (r: any, type: string) => ({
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
      created_at: r.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
      source: r.source || 'github',
      source_id: r.source_id || null,
      is_featured: r.is_featured ? 1 : 0,
      is_verified: r.is_verified ? 1 : 0,
      is_deprecated: r.is_deprecated ? 1 : 0,
      is_hidden: r.is_hidden ? 1 : 0
    });
    
    for (const p of PROJECTS) {
      upsertResource(normalize(p, 'project'));
      count++;
    }
    for (const a of AGENTS) {
      upsertResource(normalize(a, 'agent'));
      count++;
    }
    for (const m of MODELS) {
      upsertResource(normalize(m, 'model'));
      count++;
    }
    for (const s of SKILLS) {
      upsertResource(normalize(s, 'skill'));
      count++;
    }
    
    seeded = true;
    
    return NextResponse.json({ 
      message: `Seeded ${count} resources`, 
      counts: getResourceCounts() 
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Seed failed', details: String(error) }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ 
    seeded,
    counts: seeded ? getResourceCounts() : null
  });
}