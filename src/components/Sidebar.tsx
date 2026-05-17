'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { getCategories, getAllResources } from '@/lib/db/mock-service';

const CATEGORY_ICON_MAP: Record<string, string> = {
  'Open Source': '🔓',
  'AI Agent': '🤖',
  'AI Models': '🧠',
  'LLM': '🧠',
  'Skills': '🎯',
  'AI Tools': '🛠️',
  'GitHub Trending': '📈',
  'Embedding': '📊',
  'Audio': '🔊',
  'AI Search': '🔍',
  'AI Coding': '💻',
  'Productivity': '⚡',
  'AutoGen': '🤖',
  'CrewAI': '👥',
  'LangChain': '⛓️',
  'MCP Tools': '🔧',
  'OpenClaw Skills': '🌐',
  'Hermes Skills': '🧙',
};

const categories = getCategories().map(cat => ({
  slug: cat.id,
  label: cat.name_zh || cat.name,
  icon: CATEGORY_ICON_MAP[cat.name] || '📁',
  count: cat.resource_count || 0,
  description: cat.description || '',
}));

const resourceTypes = [
  { href: '/search?type=project', label: '开源项目', icon: '📦', color: '#818cf8' },
  { href: '/search?type=agent', label: 'Agent', icon: '🤖', color: '#34d399' },
  { href: '/search?type=model', label: '模型', icon: '🧠', color: '#f472b6' },
  { href: '/search?type=skill', label: 'Skills', icon: '🎯', color: '#fbbf24' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-[#09090b] border-r border-white/5 overflow-y-auto z-40">
      <div className="p-4">
        {/* Logo area */}
        <div className="mb-6 pb-4 border-b border-white/5">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl">🧠</span>
            <span className="font-bold text-sm bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              AI Ecosystem
            </span>
          </Link>
        </div>

        {/* Resource Types Quick Access */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3 px-2">
            资源类型
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {resourceTypes.map((type) => (
              <Link
                key={type.href}
                href={type.href}
                className="flex flex-col items-center gap-1 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] hover:border-white/10 transition-all"
              >
                <span className="text-lg">{type.icon}</span>
                <span className="text-xs text-zinc-400">{type.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3 px-2">
            分类浏览
          </h3>
          <nav className="space-y-1">
            {categories.map((cat, index) => {
              const isActive = pathname === `/category/${cat.slug}`;
              return (
                <motion.div
                  key={cat.slug}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <Link
                    href={`/category/${cat.slug}`}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${
                      isActive
                        ? 'bg-indigo-500/20 text-indigo-400'
                        : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="text-base">{cat.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium truncate">{cat.label}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                          isActive ? 'bg-indigo-500/30' : 'bg-white/5'
                        }`}>
                          {cat.count}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 truncate mt-0.5">{cat.description}</p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </nav>
        </div>

        {/* 热门资源 - 融合 GitHub Trending + Skills */}
        <div className="pt-4 border-t border-white/5">
          <Link
            href="/github-trending"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 hover:from-green-500/30 hover:to-emerald-500/30 transition-all mb-2"
          >
            <span className="text-lg">📈</span>
            <div className="flex-1">
              <span className="text-sm font-medium text-green-400">GitHub 热门</span>
              <span className="text-xs text-zinc-500 ml-2">100+</span>
            </div>
          </Link>
          <Link
            href="/skills"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 hover:from-indigo-500/30 hover:to-purple-500/30 transition-all mb-2"
          >
            <span className="text-lg">🌐</span>
            <div className="flex-1">
              <span className="text-sm font-medium text-indigo-400">OpenClaw Skills</span>
              <span className="text-xs text-zinc-500 ml-2">5000+</span>
            </div>
          </Link>
        </div>

        {/* 本地部署 - 融合本地大模型 + AI 工具库 */}
        <div className="pt-4 border-t border-white/5">
          <Link
            href="/local-models"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 hover:from-emerald-500/30 hover:to-teal-500/30 transition-all mb-2"
          >
            <span className="text-lg">🖥️</span>
            <div className="flex-1">
              <span className="text-sm font-medium text-emerald-400">本地大模型</span>
              <span className="text-xs text-zinc-500 ml-2">28+</span>
            </div>
          </Link>
          <Link
            href="/ai-tools"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 hover:from-orange-500/30 hover:to-red-500/30 transition-all"
          >
            <span className="text-lg">🛠️</span>
            <div className="flex-1">
              <span className="text-sm font-medium text-orange-400">AI 工具库</span>
              <span className="text-xs text-zinc-500 ml-2">Trending</span>
            </div>
          </Link>
        </div>

        {/* Bottom Links */}
        <div className="pt-4 border-t border-white/5">
          <div className="space-y-1">
            <Link
              href="/leaderboard"
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-all"
            >
              <span>📊</span>
              <span className="text-sm">热门榜单</span>
            </Link>
            <Link
              href="/workflows"
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-all"
            >
              <span>⚡</span>
              <span className="text-sm">工作流</span>
            </Link>
            <Link
              href="/submit"
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-all"
            >
              <span>➕</span>
              <span className="text-sm">提交资源</span>
            </Link>
          </div>
        </div>

        {/* Stats Footer */}
        <StatsFooter />
      </div>
    </aside>
  );
}

function StatsFooter() {
  const allResources = getAllResources();
  const agentCount = allResources.filter(r => r.type === 'agent').length;
  const modelCount = allResources.filter(r => r.type === 'model').length;

  return (
    <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
      <div className="text-center">
        <div className="text-2xl font-bold text-white">{allResources.length}</div>
        <div className="text-xs text-zinc-400">精选资源</div>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/5">
        <div className="text-center">
          <div className="text-sm font-semibold text-indigo-400">{agentCount}+</div>
          <div className="text-xs text-zinc-500">AI Agents</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold text-purple-400">{modelCount}+</div>
          <div className="text-xs text-zinc-500">LLM Models</div>
        </div>
      </div>
    </div>
  );
}
