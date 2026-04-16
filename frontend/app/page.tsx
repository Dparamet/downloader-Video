"use client";
import Navbar from '@/components/Navbar';
import { useDownloader } from '@/hooks/useDownloader';

export default function Home() {
  const { url, setUrl, isLoading, error, isValid, startDownload } = useDownloader();

  return (
    <main className="min-h-screen bg-[#f8fafc] font-sans text-slate-900">
      <Navbar />
      
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 pt-16 md:pt-20">
        <h1 className="mb-6 text-center text-5xl font-[1000] tracking-tight md:text-8xl">
          Video <span className="text-blue-600">Downloader</span>
        </h1>
        <p className="mb-12 max-w-2xl text-center text-lg text-slate-500">
          ดาวน์โหลดวิดีโอแบบแยกส่วน ดูแลรักษาง่าย สไตล์มือโปร!
        </p>

        <form
          className={`w-full rounded-[2.5rem] border-2 bg-white p-3 shadow-xl transition-all ${isValid ? 'border-green-400 ring-4 ring-green-50' : 'border-transparent focus-within:border-blue-400'}`}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void startDownload();
          }}
        >
          <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
            <input
              className="w-full flex-1 bg-transparent p-4 text-lg outline-none"
              placeholder="วางลิ้งก์ตรงนี้..."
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
              className={`min-w-[160px] rounded-[1.5rem] px-8 py-4 font-black transition-all ${isValid && !isLoading ? 'bg-blue-600 text-white shadow-lg hover:bg-blue-700' : 'cursor-not-allowed bg-slate-200 text-slate-400'}`}
            >
              {isLoading ? 'รอแป๊บ...' : 'ดาวน์โหลดเลอ!'}
            </button>
          </div>
        </form>

        <p id="downloader-help" className="mt-4 text-sm text-slate-500">
          รองรับลิงก์จาก YouTube, TikTok, Facebook, Instagram และ Vimeo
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