"use client";
import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useDownloader } from '@/hooks/useDownloader';
import { isValidUrl, sanitizeUrl } from '@/utils/validation';

const PLATFORM_LABELS: Record<string, string> = {
  youtube: 'YouTube',
  'youtube-downloader': 'YouTube',
  tiktok: 'TikTok',
  'tiktok-downloader': 'TikTok',
  facebook: 'Facebook',
  'facebook-downloader': 'Facebook',
  instagram: 'Instagram',
  'instagram-downloader': 'Instagram',
  vimeo: 'Vimeo',
  'vimeo-downloader': 'Vimeo',
};

const RECENT_DOWNLOADS_KEY = 'bro-downloader-recent-downloads';

type RecentDownload = {
  id: string;
  title: string;
  url: string;
  platform: string;
  createdAt: string;
};

const RECENT_DOWNLOADS_LIMIT = 5;

const inferTitleFromUrl = (inputUrl: string, fallbackPlatformName: string): string => {
  try {
    const normalizedUrl = /^https?:\/\//i.test(inputUrl) ? inputUrl : `https://${inputUrl}`;
    const parsed = new URL(normalizedUrl);
    const tail = parsed.pathname.split('/').filter(Boolean).pop();
    if (tail) {
      const cleanTail = decodeURIComponent(tail).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (cleanTail) {
        return cleanTail.length > 80 ? `${cleanTail.slice(0, 77)}...` : cleanTail;
      }
    }

    const hostLabel = parsed.hostname.replace(/^www\./i, '').split('.')[0];
    return `${fallbackPlatformName} ${hostLabel ? hostLabel.charAt(0).toUpperCase() + hostLabel.slice(1) : 'Video'}`;
  } catch {
    return `${fallbackPlatformName} Video`;
  }
};

const isRecentDownload = (value: unknown): value is RecentDownload => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<RecentDownload>;

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.url === 'string' &&
    isValidUrl(candidate.url) &&
    typeof candidate.platform === 'string' &&
    typeof candidate.createdAt === 'string' &&
    !Number.isNaN(Date.parse(candidate.createdAt))
  );
};

const loadRecentDownloads = (): RecentDownload[] => {
  try {
    if (typeof window === 'undefined') {
      return [];
    }

    const stored = window.localStorage.getItem(RECENT_DOWNLOADS_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isRecentDownload).slice(0, 8);
  } catch {
    return [];
  }
};

export default function PlatformPage() {
  const params = useParams();
  const rawPlatform = params.platform;
  const platform = Array.isArray(rawPlatform) ? rawPlatform[0] : rawPlatform ?? '';

  const { url, setUrl, isLoading, error, isValid, startDownload } = useDownloader();
  const [recentDownloads, setRecentDownloads] = useState<RecentDownload[]>(() => loadRecentDownloads());

  const formatName = (name: string) => {
    if (!name) return "";
    return PLATFORM_LABELS[name.toLowerCase()] ?? name.charAt(0).toUpperCase() + name.slice(1);
  };

  const platformName = formatName(platform.replace('-downloader', '')) || 'Platform';
  const guideSteps = useMemo(
    () => [
      { title: 'Copy Link', description: `ไปที่ ${platformName} แล้วกด Share จากนั้นคัดลอกลิงก์ของวิดีโอที่ต้องการ` },
      { title: 'Paste Link', description: `วางลิงก์ลงในช่องด้านบน ระบบจะตรวจสอบให้ว่าเป็นลิงก์ที่รองรับหรือไม่` },
      { title: 'Download', description: 'กดดาวน์โหลด แล้วรอระบบเตรียมไฟล์ให้ พร้อมจัดเก็บใน Recent Downloads อัตโนมัติ' },
    ],
    [platformName]
  );

  const persistRecentDownloads = (updater: (currentItems: RecentDownload[]) => RecentDownload[]) => {
    setRecentDownloads((currentItems) => {
      const nextItems = updater(currentItems);
      window.localStorage.setItem(RECENT_DOWNLOADS_KEY, JSON.stringify(nextItems));
      return nextItems;
    });
  };

  const handleDownloadSuccess = ({ url: downloadedUrl, title }: { url: string; title: string }) => {
    const safeUrl = sanitizeUrl(downloadedUrl);

    if (!safeUrl) {
      return;
    }

    const nextItem: RecentDownload = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title: title || inferTitleFromUrl(safeUrl, platformName),
      url: safeUrl,
      platform: platformName,
      createdAt: new Date().toISOString(),
    };

    persistRecentDownloads((currentItems) => [nextItem, ...currentItems.filter((item) => item.url !== nextItem.url)].slice(0, RECENT_DOWNLOADS_LIMIT));
  };

  const clearRecentDownloads = () => {
    persistRecentDownloads(() => []);
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] font-sans text-slate-900">
      <Navbar />
      
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
          <section className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="mb-4 inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              {platformName} ready for download
            </div>
            <h1 className="max-w-3xl text-4xl font-[1000] tracking-tight text-slate-950 sm:text-5xl md:text-6xl">
              {platformName} <span className="text-blue-600">Downloader</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-500 sm:text-lg">
              ดาวน์โหลดวิดีโอจาก {platformName} ได้ฟรี ง่ายๆ เพียงแค่วางลิงก์แล้วกดดาวน์โหลด ระบบรองรับมือถือและใช้ได้สะดวกทุกขนาดหน้าจอ
            </p>

            <div className={`mt-8 w-full rounded-[2rem] border-2 bg-white p-3 shadow-xl transition-all ${isValid ? 'border-green-400 ring-4 ring-green-50' : 'border-transparent focus-within:border-blue-400'}`}>
              <form
                className="flex flex-col gap-3 md:flex-row md:items-center"
                onSubmit={(event) => {
                  event.preventDefault();
                  void startDownload({
                    title: inferTitleFromUrl(url, platformName),
                    onSuccess: handleDownloadSuccess,
                  });
                }}
              >
                <input
                  className="w-full flex-1 rounded-[1.25rem] bg-slate-50 px-4 py-4 text-base outline-none placeholder:text-slate-400 sm:text-lg"
                  placeholder={`วางลิงก์ ${platformName} ของคุณที่นี่...`}
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  inputMode="url"
                  autoComplete="url"
                  maxLength={2048}
                  spellCheck={false}
                />
                <button
                  type="submit"
                  disabled={!isValid || isLoading}
                  className={`min-h-14 min-w-[160px] rounded-[1.25rem] px-8 py-4 text-base font-black transition-all sm:text-lg ${isValid && !isLoading ? 'bg-blue-600 text-white shadow-lg hover:bg-blue-700' : 'cursor-not-allowed bg-slate-200 text-slate-400'}`}
                >
                  {isLoading ? 'รอแป๊บ...' : 'ดาวน์โหลดเลอ!'}
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
                <p>รองรับลิงก์ที่ปลอดภัยและตรวจสอบความถูกต้องอัตโนมัติ</p>
                <p>{isValid ? 'ลิงก์พร้อมดาวน์โหลด' : 'วางลิงก์ก่อนแล้วระบบจะตรวจสอบให้'}</p>
              </div>
            </div>

            <div className="mt-4 min-h-10 w-full">
              {error && <p className="rounded-xl bg-red-50 px-4 py-3 font-bold text-red-500">{error}</p>}
            </div>
          </section>

          <aside className="space-y-4 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-xl font-bold text-slate-900">How to download?</h2>
            <p className="text-sm leading-6 text-slate-500">
              เว็บ Downloader ระดับโลกต้องมี “วิธีใช้งาน” บอกไว้ชัดๆ เพื่อช่วยทั้งคนใช้ครั้งแรกและช่วย SEO ด้วย
            </p>
            <div className="space-y-3">
              {guideSteps.map((step, index) => (
                <div key={step.title} className="flex gap-3 rounded-2xl bg-slate-50 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>

        <section className="mt-10 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Recent Downloads</h2>
              <p className="mt-1 text-sm text-slate-500">ประวัติการดาวน์โหลดล่าสุดจะถูกเก็บในเครื่องนี้ผ่าน localStorage</p>
            </div>
            <button
              type="button"
              onClick={clearRecentDownloads}
              className="self-start rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Clear history
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recentDownloads.length > 0 ? (
              recentDownloads.map((item) => (
                <article key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                      {item.platform}
                    </span>
                    <span className="text-xs text-slate-400">{new Date(item.createdAt).toLocaleString('th-TH')}</span>
                  </div>
                  <h3 className="mt-3 line-clamp-2 font-bold text-slate-900">{item.title}</h3>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 block break-all text-sm text-slate-500 underline decoration-slate-300 underline-offset-4 hover:text-blue-600"
                  >
                    {item.url}
                  </a>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500 sm:col-span-2 xl:col-span-3">
                ยังไม่มีรายการ Recent Downloads ลองดาวน์โหลดสักครั้งแล้วระบบจะเก็บไว้ให้ดูต่อได้
              </div>
            )}
          </div>
        </section>

        <section className="mt-10 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-2xl font-bold text-slate-900">วิธีดาวน์โหลดวิดีโอ {platformName}</h2>
          <ul className="mt-4 list-decimal space-y-4 pl-5 text-slate-600">
            <li>ไปที่แอปหรือเว็บ {platformName} แล้วเลือกวิดีโอที่ต้องการ</li>
            <li>กดปุ่ม Share แล้วเลือก &quot;Copy Link&quot;</li>
            <li>นำลิงก์มาวางในช่องค้นหาด้านบน แล้วกดปุ่ม &quot;ดาวน์โหลดเลอ!&quot;</li>
            <li>รอระบบประมวลผล แล้วเลือกความละเอียดที่ต้องการ</li>
          </ul>
        </section>
      </div>
    </main>
  );
}