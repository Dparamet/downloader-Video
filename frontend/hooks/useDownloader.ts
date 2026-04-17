import { useCallback, useMemo, useRef, useState } from 'react';
import { isValidUrl, sanitizeUrl } from '../utils/validation';

type Language = 'th' | 'en';

type DownloadSuccessPayload = {
  url: string;
  title: string;
  directUrl: string;
};

type StartDownloadOptions = {
  title?: string;
  onSuccess?: (payload: DownloadSuccessPayload) => void;
};

export const useDownloader = (language: Language = 'th') => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const lastClickRef = useRef(0);

  const backendBaseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

  const normalizedUrl = url.trim();
  const isValid = useMemo(() => isValidUrl(normalizedUrl), [normalizedUrl]);

  const messages = useMemo(
    () =>
      language === 'th'
        ? {
            unsupported: 'ลิ้งก์นี้ยังไม่รองรับนะเพื่อน!',
            empty: 'วางลิ้งก์ก่อนนะเพื่อน',
            tooFast: 'กดรัวเกินไปแล้ว! รอ 3 วิสิชาย',
            failedFromSource: 'ไม่สามารถดาวน์โหลดจากลิงก์นี้ได้',
            defaultTitle: 'Downloaded Video',
            noFile: 'ระบบไม่พบไฟล์สำหรับดาวน์โหลด',
            backendOffline: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบว่า backend รันอยู่ที่พอร์ต 8000',
            unknown: 'เกิดข้อผิดพลาดระหว่างดาวน์โหลด ลองใหม่อีกครั้งนะ',
          }
        : {
            unsupported: 'This link is not supported yet.',
            empty: 'Please paste a link first.',
            tooFast: 'Whoa there! Please wait 3 seconds before trying again.',
            failedFromSource: 'Unable to download from this link.',
            defaultTitle: 'Downloaded Video',
            noFile: 'No downloadable file was returned by the server.',
            backendOffline: 'Cannot reach the backend. Please make sure it is running on port 8000.',
            unknown: 'Something went wrong while downloading. Please try again.',
          },
    [language]
  );

  const validationError = normalizedUrl && !isValid ? messages.unsupported : '';
  const displayError = error || validationError;

  const startDownload = useCallback(async (options?: StartDownloadOptions) => {
    const now = Date.now();
    const safeUrl = sanitizeUrl(normalizedUrl);

    if (!normalizedUrl) {
      setError(messages.empty);
      return;
    }

    if (!isValid || !safeUrl) {
      setError(messages.unsupported);
      return;
    }

    if (now - lastClickRef.current < 3000) {
      setError(messages.tooFast);
      return;
    }

    lastClickRef.current = now;
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${backendBaseUrl}/api/download`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/octet-stream',
        },
        body: JSON.stringify({ url: safeUrl }),
      });

      const responseBody = (await response.clone().json().catch(() => null)) as
        | { status?: string; title?: string; direct_url?: string; detail?: string }
        | null;

      if (!response.ok) {
        const detail = responseBody?.detail?.trim();
        throw new Error(detail || messages.failedFromSource);
      }

      const title = options?.title?.trim() || messages.defaultTitle;
      const blob = await response.blob();

      if (!blob.size) {
        throw new Error(messages.noFile);
      }

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = `${title}.mp4`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);

      options?.onSuccess?.({ url: safeUrl, title, directUrl: `${backendBaseUrl}/api/download` });
    } catch (caughtError) {
      if (caughtError instanceof TypeError) {
        setError(messages.backendOffline);
        return;
      }

      const message = caughtError instanceof Error && caughtError.message
        ? caughtError.message
        : messages.unknown;
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [backendBaseUrl, isValid, messages, normalizedUrl]);

  return { url, setUrl, isLoading, error: displayError, isValid, startDownload };
};