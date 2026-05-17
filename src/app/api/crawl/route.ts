import { NextRequest, NextResponse } from "next/server";
import { initDb } from "@/lib/db/database";
import { crawlGitHub } from "@/lib/db/crawlers/github";
import { crawlHuggingFace } from "@/lib/db/crawlers/huggingface";

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const source = searchParams.get("source") || "all";
  
  try {
    initDb();
    
    const results: any = {};
    
    if (source === "all" || source === "github") {
      console.log("Starting GitHub crawl...");
      results.github = await crawlGitHub();
    }
    
    if (source === "all" || source === "huggingface") {
      console.log("Starting HuggingFace crawl...");
      results.huggingface = await crawlHuggingFace();
    }
    
    const totalAdded = Object.values(results).reduce((sum: number, r: any) => sum + (r.added || 0), 0);
    
    return NextResponse.json({
      success: true,
      total_added: totalAdded,
      results
    });
  } catch (error) {
    console.error("Crawl error:", error);
    return NextResponse.json({ 
      success: false, 
      error: String(error)
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ 
    available_sources: ["github", "huggingface", "all"],
    usage: "POST /api/crawl?source=github|huggingface|all"
  });
}