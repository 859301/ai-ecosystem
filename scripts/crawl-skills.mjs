// Skills Crawler - 使用 Playwright 从 clawskills.sh 提取数据
import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

await page.setViewportSize({ width: 1920, height: 1080 });

console.log('正在访问 clawskills.sh...');
await page.goto('https://clawskills.sh/', { waitUntil: 'networkidle', timeout: 60000 });

await page.waitForTimeout(3000);

const skills = await page.evaluate(() => {
  const results = [];
  const skillLinks = document.querySelectorAll('a[href^="/skills/"]');
  
  skillLinks.forEach((link, index) => {
    const text = link.textContent || '';
    const parts = text.split('\n').map(p => p.trim()).filter(Boolean);
    
    if (parts.length >= 3) {
      results.push({
        rank: parts[0] || String(index + 1),
        name: parts[1] || '',
        author: parts[2] || '',
        description: parts[3] || '',
        stars: parts[4] || '0',
        downloads: parts[5] || '0',
      });
    }
  });
  
  return results;
});

console.log(`提取到 ${skills.length} 个技能`);
console.log('示例数据:', JSON.stringify(skills.slice(0, 3), null, 2));

const categories = await page.evaluate(() => {
  const cats = [];
  const buttons = document.querySelectorAll('nav button');
  
  buttons.forEach(btn => {
    const text = btn.textContent || '';
    const match = text.match(/^(.+?)\s+(\d+)$/);
    if (match) {
      cats.push({ name: match[1], count: parseInt(match[2]) });
    }
  });
  
  return cats;
});

console.log('\n分类统计:', JSON.stringify(categories, null, 2));

await browser.close();