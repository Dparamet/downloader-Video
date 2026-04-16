import { useCallback, useMemo, useRef, useState } from 'react';
import { isValidUrl, sanitizeUrl } from '../utils/validation';

type DownloadSuccessPayload = {
  url: string;
  title: string;
  directUrl: string;
};

type StartDownloadOptions = {
  title?: string;
  onSuccess?: (payload: DownloadSuccessPayload) => void;
};

export const useDownloader = () => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const lastClickRef = useRef(0);

  const backendBaseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

  const normalizedUrl = url.trim();
  const isValid = useMemo(() => isValidUrl(normalizedUrl), [normalizedUrl]);

  const validationError = normalizedUrl && !isValid ? 'ลิ้งก์นี้ยังไม่รองรับนะเพื่อน!' : '';
  const displayError = error || validationError;

  const startDownload = useCallback(async (options?: StartDownloadOptions) => {
    const now = Date.now();
    const safeUrl = sanitizeUrl(normalizedUrl);

    if (!normalizedUrl) {
      setError('วางลิ้งก์ก่อนนะเพื่อน');
      return;
    }

    if (!isValid || !safeUrl) {
      setError('ลิ้งก์นี้ยังไม่รองรับนะเพื่อน!');
      return;
    }

    if (now - lastClickRef.current < 3000) {
      setError('กดรัวเกินไปแล้ว! รอ 3 วิสิชาย');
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
        throw new Error(detail || 'ไม่สามารถดาวน์โหลดจากลิงก์นี้ได้');
      }

      const title = options?.title?.trim() || 'Downloaded Video';
      const blob = await response.blob();

      if (!blob.size) {
        throw new Error('ระบบไม่พบไฟล์สำหรับดาวน์โหลด');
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
        setError('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบว่า backend รันอยู่ที่พอร์ต 8000');
        return;
      }

      const message = caughtError instanceof Error && caughtError.message
        ? caughtError.message
        : 'เกิดข้อผิดพลาดระหว่างดาวน์โหลด ลองใหม่อีกครั้งนะ';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [backendBaseUrl, isValid, normalizedUrl]);

  return { url, setUrl, isLoading, error: displayError, isValid, startDownload };
};