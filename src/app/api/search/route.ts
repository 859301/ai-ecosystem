import { NextRequest, NextResponse } from "next/server";
import { initDb, searchResources, getResourcesByType, getTrendingResources, getResourceCounts } from "@/lib/db/database";
import { getDb } from "@/lib/db/database";

// Initialize database on first request
let dbInitialized = false;
function ensureDb() {
  if (!dbInitialized) {
    initDb();
    dbInitialized = true;
  }
}

export async function GET(request: NextRequest) {
  ensureDb();
  
  const { searchParams } = new URL(request.url);
  
  const query = searchParams.get("q") || "";
  const type = searchParams.get("type") || "";
  const category = searchParams.get("category") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "12");
  const sort = searchParams.get("sort") || "trending";
  
  try {
    let result: { resources: any[]; total: number };
    
    // Search mode
    if (query) {
      result = searchResources(query, { type: type || undefined, category: category || undefined, limit: pageSize, offset: (page - 1) * pageSize });
    } 
    // Filter by type
    else if (type) {
      result = getResourcesByType(type, pageSize, (page - 1) * pageSize);
    }
    // Get trending
    else {
      const resources = getTrendingResources(pageSize);
      const allCounts = getResourceCounts();
      const total = allCounts.reduce((sum, c) => sum + c.count, 0);
      result = { resources, total };
    }
    
    // Calculate facets
    const counts = getResourceCounts();
    const types: Record<string, number> = {};
    for (const c of counts) {
      types[c.type] = c.count;
    }
    
    // Get categories
    const db = getDb();
    const categories = db.prepare(`
      SELECT category, COUNT(*) as count 
      FROM resources 
      WHERE is_hidden = 0 
      GROUP BY category 
      ORDER BY count DESC
    `).all();
    const categoryFacets: Record<string, number> = {};
    for (const c of categories as any[]) {
      categoryFacets[c.category] = c.count;
    }
    
    return NextResponse.json({
      results: result.resources.map(r => ({ resource: r, score: 1 })),
      total: result.total,
      page,
      pageSize,
      totalPages: Math.ceil(result.total / pageSize),
      facets: { types, categories: categoryFacets },
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}