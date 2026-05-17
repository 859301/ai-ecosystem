// Skills Crawler - 从 VoltAgent/awesome-openclaw-skills 解析所有 OpenClaw Skills
const GITHUB_RAW = 'https://raw.githubusercontent.com/VoltAgent/awesome-openclaw-skills/main';
const CATEGORIES_API = 'https://api.github.com/repos/VoltAgent/awesome-openclaw-skills/contents/categories';

const CATEGORY_FILES = [
  'ai-and-llms.md',
  'apple-apps-and-services.md',
  'browser-and-automation.md',
  'calendar-and-scheduling.md',
  'clawdbot-tools.md',
  'cli-utilities.md',
  'coding-agents-and-ides.md',
  'communication.md',
  'data-and-analytics.md',
  'devops-and-cloud.md',
  'gaming.md',
  'git-and-github.md',
  'health-and-fitness.md',
  'image-and-video-generation.md',
  'ios-and-macos-development.md',
  'marketing-and-sales.md',
  'media-and-streaming.md',
  'moltbook.md',
  'notes-and-pkm.md',
  'pdf-and-documents.md',
  'personal-development.md',
  'productivity-and-tasks.md',
  'search-and-research.md',
  'security-and-passwords.md',
  'self-hosted-and-automation.md',
  'shopping-and-e-commerce.md',
  'smart-home-and-iot.md',
  'speech-and-transcription.md',
  'transportation.md',
  'web-and-frontend-development.md'
];

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function parseCategoryPage(markdown, categoryName) {
  const skills = [];
  const lines = markdown.split('\n');
  
  for (const line of lines) {
    const skillMatch = line.match(/^-\s+\[([^\]]+)\]\(([^)]+)\)\s+-\s+(.+)/);
    if (skillMatch) {
      const name = skillMatch[1].trim();
      const url = skillMatch[2].trim();
      const description = skillMatch[3].trim();
      
      let slug = '';
      const urlMatch = url.match(/skills\/(.+)/);
      if (urlMatch) {
        slug = urlMatch[1];
      }
      
      skills.push({
        name,
        slug,
        category: categoryName,
        description,
        url,
      });
    }
  }
  
  return skills;
}

async function crawlAllSkills() {
  console.log('开始爬取 OpenClaw Skills...\n');
  
  const allSkills = [];
  const categories = [];
  
  for (const file of CATEGORY_FILES) {
    const categoryName = file.replace('.md', '').replace(/-and-/g, ' & ').replace(/-/g, ' ');
    const categorySlug = slugify(categoryName);
    
    console.log(`获取分类: ${categoryName}...`);
    
    try {
      const response = await fetch(`${GITHUB_RAW}/categories/${file}`);
      if (!response.ok) {
        console.log(`  失败: ${response.status}`);
        continue;
      }
      
      const markdown = await response.text();
      const skills = parseCategoryPage(markdown, categoryName);
      
      allSkills.push(...skills);
      categories.push({
        name: categoryName,
        slug: categorySlug,
        count: skills.length
      });
      
      console.log(`  成功: ${skills.length} 个 skills`);
    } catch (err) {
      console.log(`  错误: ${err.message}`);
    }
  }
  
  console.log(`\n总计: ${allSkills.length} 个 skills，${categories.length} 个分类`);
  
  return { skills: allSkills, categories };
}

async function main() {
  const { skills, categories } = await crawlAllSkills();
  
  // 保存到文件
  const fs = await import('fs');
  const data = { 
    skills, 
    categories, 
    totalCount: skills.length,
    categoryCount: categories.length,
    crawledAt: new Date().toISOString() 
  };
  
  const outputPath = './src/data/openclaw-skills.json';
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
  console.log(`\n已保存到 ${outputPath}`);
  
  // 打印分类统计
  console.log('\n分类统计:');
  categories.sort((a, b) => b.count - a.count).forEach(cat => {
    console.log(`  ${cat.name}: ${cat.count}`);
  });
}

main().catch(console.error);