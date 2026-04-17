"use client";
import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useUiPreferences } from '@/components/UiPreferencesProvider';
import { useDownloader } from '@/hooks/useDownloader';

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

type GuideContent = {
  th: string[];
  en: string[];
};

const PLATFORM_GUIDES: Record<string, GuideContent> = {
  youtube: {
    th: [
      'เปิดแอป YouTube แล้วเข้าไปที่วิดีโอที่ต้องการดาวน์โหลด',
      'กดปุ่ม Share แล้วเลือก "Copy link"',
      'วางลิงก์ลงในช่องด้านบน แล้วกด "ดาวน์โหลดเลอ!"',
      'รอให้ระบบประมวลผล แล้วไฟล์จะเริ่มดาวน์โหลดอัตโนมัติ',
    ],
    en: [
      'Open YouTube and go to the video you want to download.',
      'Tap Share and choose "Copy link".',
      'Paste the link in the box above and click "Download now!".',
      'Wait for processing, then your file will download automatically.',
    ],
  },
  tiktok: {
    th: [
      'เปิด TikTok แล้วเลือกวิดีโอที่ต้องการ',
      'กดปุ่ม Share จากนั้นเลือก "Copy link"',
      'นำลิงก์มาวางในช่องดาวน์โหลดด้านบน',
      'กดปุ่มดาวน์โหลด และรอระบบเตรียมไฟล์ให้',
    ],
    en: [
      'Open TikTok and pick the video you want.',
      'Tap Share, then select "Copy link".',
      'Paste the link into the downloader input above.',
      'Click download and wait while we prepare your file.',
    ],
  },
  facebook: {
    th: [
      'เปิดโพสต์วิดีโอใน Facebook ที่ต้องการดาวน์โหลด',
      'กด Share หรือเมนูจุดสามจุด แล้วเลือกคัดลอกลิงก์',
      'วางลิงก์ Facebook ในช่องด้านบน',
      'กดดาวน์โหลดเพื่อรับไฟล์วิดีโอ',
    ],
    en: [
      'Open the Facebook video post you want to download.',
      'Tap Share or the three-dot menu, then copy the link.',
      'Paste the Facebook link into the input above.',
      'Click download to get the video file.',
    ],
  },
  instagram: {
    th: [
      'เปิดโพสต์หรือ Reels ใน Instagram ที่ต้องการ',
      'แตะเมนู Share แล้วเลือกคัดลอกลิงก์',
      'วางลิงก์ลงในช่องดาวน์โหลดของหน้านี้',
      'กดดาวน์โหลดเพื่อบันทึกวิดีโอ',
    ],
    en: [
      'Open the Instagram post or Reels you want.',
      'Tap Share and copy the link.',
      'Paste the link into this page input box.',
      'Click download to save the video.',
    ],
  },
  vimeo: {
    th: [
      'เปิดวิดีโอใน Vimeo ที่ต้องการดาวน์โหลด',
      'คัดลอก URL ของวิดีโอนั้นจากแถบที่อยู่',
      'วางลิงก์ลงในช่องด้านบน',
      'กดปุ่มดาวน์โหลดเพื่อเริ่มโหลดไฟล์',
    ],
    en: [
      'Open the Vimeo video you want to download.',
      'Copy the video URL from the address bar.',
      'Paste the link into the input above.',
      'Click download to start downloading the file.',
    ],
  },
};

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

export default function PlatformPage() {
  const params = useParams();
  const rawPlatform = params.platform;
  const platform = Array.isArray(rawPlatform) ? rawPlatform[0] : rawPlatform ?? '';
  const { language } = useUiPreferences();

  const { url, setUrl, isLoading, error, isValid, startDownload } = useDownloader(language);

  const formatName = (name: string) => {
    if (!name) return "";
    return PLATFORM_LABELS[name.toLowerCase()] ?? name.charAt(0).toUpperCase() + name.slice(1);
  };

  const platformKey = platform.replace('-downloader', '').toLowerCase();
  const platformName = formatName(platformKey) || 'Platform';
  const fallbackGuide: GuideContent = {
    th: [
      'คัดลอกลิงก์วิดีโอจากแพลตฟอร์มที่ต้องการ',
      'วางลิงก์ลงในช่องดาวน์โหลดด้านบน',
      'กดดาวน์โหลดและรอระบบประมวลผล',
    ],
    en: [
      'Copy the video link from your target platform.',
      'Paste the link into the input above.',
      'Click download and wait for processing.',
    ],
  };

  const guideContent = PLATFORM_GUIDES[platformKey] ?? fallbackGuide;

  const copy = language === 'th'
    ? {
        description: `ดาวน์โหลดวิดีโอจาก ${platformName} ได้ฟรี แค่วางลิงก์และกดดาวน์โหลด`,
        placeholder: `วางลิงก์ ${platformName} ของคุณที่นี่...`,
        loading: 'รอแป๊บ...',
        download: 'ดาวน์โหลดเลอ!',
        support: 'รองรับลิงก์ปลอดภัยและตรวจสอบความถูกต้องอัตโนมัติ',
        guideTitle: `วิธีดาวน์โหลดวิดีโอ ${platformName}`,
        guideSubTitle: 'ทำตามขั้นตอนด้านล่างเพื่อดาวน์โหลดให้เร็วและถูกต้อง',
      }
    : {
        description: `Download videos from ${platformName} for free. Just paste your link and hit download.`,
        placeholder: `Paste your ${platformName} link here...`,
        loading: 'Please wait...',
        download: 'Download now!',
        support: 'Supports secure links with automatic validation',
        guideTitle: `How to download ${platformName} videos`,
        guideSubTitle: 'Follow the steps below for the fastest and cleanest workflow',
      };

  const guideSteps = useMemo(() => (language === 'th' ? guideContent.th : guideContent.en), [guideContent, language]);

  return (
    <main className="min-h-screen bg-[var(--background)] font-sans text-[var(--foreground)] transition-colors">
      <Navbar />
      
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 pb-16 pt-12 text-center md:pt-20">
        <h1 className="mb-4 text-center text-5xl font-[1000] tracking-tight md:text-8xl">
          {platformName} <span className="text-blue-600">Downloader</span>
        </h1>
        <p className="mb-12 max-w-2xl text-center text-lg text-[var(--muted)]">
          {copy.description}
        </p>

        <form
          className={`w-full rounded-[2.5rem] border-2 bg-[var(--surface)] p-3 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl ${isValid ? 'border-green-400 ring-4 ring-green-50' : 'border-transparent focus-within:border-blue-400'}`}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void startDownload({
              title: inferTitleFromUrl(url, platformName),
            });
          }}
        >
          <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
            <input
              className="w-full flex-1 bg-transparent p-4 text-lg outline-none"
              placeholder={copy.placeholder}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              inputMode="url"
              autoComplete="url"
              maxLength={2048}
              spellCheck={false}
              enterKeyHint="go"
            />
            <button
              type="submit"
              disabled={!isValid || isLoading}
              aria-busy={isLoading}
              className={`min-w-[160px] rounded-[1.5rem] px-8 py-4 font-black transition-all duration-200 ${isValid && !isLoading ? 'bg-blue-600 text-white shadow-lg hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl' : 'cursor-not-allowed bg-[var(--surface-muted)] text-[var(--muted)]'}`}
            >
              {isLoading ? copy.loading : copy.download}
            </button>
          </div>
        </form>

        <p className="mt-4 text-sm text-[var(--muted)]">{copy.support}</p>

        <div className="mt-4 min-h-10 w-full" aria-live="polite">
          {error && <p className="rounded-lg bg-red-50 px-4 py-2 font-bold text-red-500">{error}</p>}
        </div>

        <section className="mt-8 w-full rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-6">
          <h2 className="text-2xl font-bold text-[var(--foreground)]">{copy.guideTitle}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{copy.guideSubTitle}</p>
          <ul className="mt-4 list-decimal space-y-3 pl-5 text-[var(--foreground)]">
            {guideSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </section>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs font-bold uppercase tracking-wide">
          {Object.values(PLATFORM_LABELS)
            .filter((value, index, array) => array.indexOf(value) === index)
            .map((tag) => (
              <span key={tag} className={`rounded-full border px-3 py-1 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${tag === platformName ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--muted)]'}`}>
                {tag}
              </span>
            ))}
        </div>
      </div>
    </main>
  );
}