'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SearchIcon, MenuIcon } from 'lucide-react';

const navItems = [
  { href: '/', label: '首页', icon: '🏠' },
  { href: '/search', label: '搜索', icon: '🔍' },
  { href: '/leaderboard', label: '榜单', icon: '📊' },
  { href: '/submit', label: '提交', icon: '➕' },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 left-64 right-0 z-50 border-b border-white/5 bg-[#09090b]/80 backdrop-blur-xl">
      <div className="flex items-center justify-between h-14 px-6">
        {/* Left: Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🧠</span>
          <span className="font-bold text-sm bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            AI Ecosystem
          </span>
        </Link>

        {/* Center: Search */}
        <div className="flex-1 max-w-xl mx-8">
          <Link
            href="/search"
            className="flex items-center gap-3 w-full px-4 py-2 rounded-xl bg-white/[0.03] border border-white/[0.05] text-zinc-500 hover:border-white/10 transition-all"
          >
            <SearchIcon size={16} />
            <span className="text-sm">搜索 AI Agent、模型、工具...</span>
            <kbd className="ml-auto text-xs bg-white/5 px-2 py-1 rounded">⌘K</kbd>
          </Link>
        </div>

        {/* Right: Nav */}
        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
