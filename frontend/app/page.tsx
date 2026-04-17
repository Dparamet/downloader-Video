"use client";
import Navbar from '@/components/Navbar';
import { useUiPreferences } from '@/components/UiPreferencesProvider';
import { useDownloader } from '@/hooks/useDownloader';

export default function Home() {
  const { language } = useUiPreferences();
  const { url, setUrl, isLoading, error, isValid, startDownload } = useDownloader(language);

  const copy = language === 'th'
    ? {
        subtitle: 'ดาวน์โหลดวิดีโอแบบแยกส่วน ดูแลรักษาง่าย สไตล์มือโปร!',
        placeholder: 'วางลิ้งก์ตรงนี้...',
        loading: 'รอแป๊บ...',
        download: 'ดาวน์โหลดเลอ!',
        support: 'รองรับลิงก์จาก YouTube, TikTok, Facebook, Instagram และ Vimeo',
      }
    : {
        subtitle: 'Clean, modular video downloader — easy to maintain and built like a pro.',
        placeholder: 'Paste your link here...',
        loading: 'Please wait...',
        download: 'Download now!',
        support: 'Supports links from YouTube, TikTok, Facebook, Instagram, and Vimeo',
      };

  return (
    <main className="min-h-screen bg-[var(--background)] font-sans text-[var(--foreground)] transition-colors">
      <Navbar />
      
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 pt-16 md:pt-20">
        <h1 className="mb-6 text-center text-5xl font-[1000] tracking-tight md:text-8xl">
          Video <span className="text-blue-600">Downloader</span>
        </h1>
        <p className="mb-12 max-w-2xl text-center text-lg text-[var(--muted)]">
          {copy.subtitle}
        </p>

        <form
          className={`w-full rounded-[2.5rem] border-2 bg-[var(--surface)] p-3 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl ${isValid ? 'border-green-400 ring-4 ring-green-50' : 'border-transparent focus-within:border-blue-400'}`}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void startDownload();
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
              aria-invalid={Boolean(error)}
              aria-describedby="downloader-help downloader-error"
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

        <p id="downloader-help" className="mt-4 text-sm text-[var(--muted)]">
          {copy.support}
        </p>

        {/* Status Message */}
        <div className="mt-4 min-h-10" aria-live="polite">
          {error && (
            <p id="downloader-error" className="rounded-lg bg-red-50 px-4 py-2 font-bold text-red-500">
              {error}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}