import Link from 'next/link';

export default function Navbar() {
  const menu = [
    { label: 'YouTube', href: '/youtube' },
    { label: 'TikTok', href: '/tiktok' },
    { label: 'Facebook', href: '/facebook' },
    { label: 'Instagram', href: '/instagram' },
  ] as const;

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between border-b bg-white px-6 py-5 shadow-sm md:px-12" aria-label="Main navigation">
      <div className="text-2xl font-black tracking-tighter text-blue-600 uppercase">BroDown</div>
      <div className="hidden gap-8 text-sm font-bold text-slate-500 lg:flex">
        {menu.map((item) => (
          <Link key={item.href} href={item.href} className="transition-all hover:text-blue-600">
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}