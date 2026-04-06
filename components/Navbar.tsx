export default function Navbar() {
  const menu = ['YouTube', 'TikTok', 'Facebook', 'Instagram'] as const;

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between border-b bg-white px-6 py-5 shadow-sm md:px-12">
      <div className="text-2xl font-black tracking-tighter text-blue-600 uppercase">BroDown</div>
      <div className="hidden gap-8 text-sm font-bold text-slate-500 lg:flex">
        {menu.map((item) => (
          <a key={item} href="#" className="transition-all hover:text-blue-600">
            {item}
          </a>
        ))}
      </div>
      <button type="button" aria-label="Toggle theme" className="rounded-full bg-slate-100 p-2 transition-all hover:bg-slate-200">
        🌙
      </button>
    </nav>
  );
}