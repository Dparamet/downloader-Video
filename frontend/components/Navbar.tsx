"use client";

import Link from 'next/link';
import { useUiPreferences } from './UiPreferencesProvider';

export default function Navbar() {
  const { theme, language, toggleTheme, toggleLanguage } = useUiPreferences();

  const menu = [
    { label: 'YouTube', href: '/youtube' },
    { label: 'TikTok', href: '/tiktok' },
    { label: 'Facebook', href: '/facebook' },
    { label: 'Instagram', href: '/instagram' },
  ] as const;

  const labels = language === 'th'
    ? {
        theme: theme === 'light' ? 'Night' : 'Day',
        language: 'TH/ENG',
        nav: 'เมนูหลัก',
      }
    : {
        theme: theme === 'light' ? 'Night' : 'Day',
        language: 'TH/ENG',
        nav: 'Main navigation',
      };

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-6 py-5 shadow-sm backdrop-blur md:px-12" aria-label={labels.nav}>
      <div className="text-2xl font-black tracking-tighter text-blue-600 uppercase">BroDown</div>
      <div className="hidden gap-8 text-sm font-bold text-[var(--muted)] lg:flex">
        {menu.map((item) => (
          <Link key={item.href} href={item.href} className="inline-block transition-all duration-200 hover:-translate-y-0.5 hover:text-blue-600">
            {item.label}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--foreground)] transition duration-200 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-sm sm:text-sm"
          aria-label="Toggle day and night mode"
        >
          {labels.theme}
        </button>
        <button
          type="button"
          onClick={toggleLanguage}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--foreground)] transition duration-200 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-sm sm:text-sm"
          aria-label="Toggle Thai and English language"
        >
          {labels.language}
        </button>
      </div>
    </nav>
  );
}