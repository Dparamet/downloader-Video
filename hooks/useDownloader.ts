import { useCallback, useMemo, useRef, useState } from 'react';
import { isValidUrl, sanitizeUrl } from '../utils/validation';

type DownloadSuccessPayload = {
  url: string;
  title: string;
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

  const normalizedUrl = url.trim();
  const isValid = useMemo(() => isValidUrl(normalizedUrl), [normalizedUrl]);

  const validationError = normalizedUrl && !isValid ? 'ลิ้งก์นี้ยังไม่รองรับนะเพื่อน!' : '';
  const displayError = error || validationError;

  const startDownload = useCallback(async (options?: StartDownloadOptions) => {
    const now = Date.now();
    if (!normalizedUrl) {
      setError('วางลิ้งก์ก่อนนะเพื่อน');
      return;
    }

    if (!isValid) {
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
      const safeUrl = sanitizeUrl(normalizedUrl);
      console.log('Processing Sanitized URL:', safeUrl);
      await new Promise((res) => setTimeout(res, 2500));
      const title = options?.title?.trim() || 'Downloaded Video';
      options?.onSuccess?.({ url: safeUrl, title });
      alert('Backend พร้อมเมื่อไหร่ สอยวิดีโอได้ทันที!');
    } catch {
      setError('เกิดข้อผิดพลาดระหว่างเตรียมดาวน์โหลด');
    } finally {
      setIsLoading(false);
    }
  }, [isValid, normalizedUrl]);

  return { url, setUrl, isLoading, error: displayError, isValid, startDownload };
};