export const SUPPORTED_DOMAINS = [
  'youtube.com',
  'youtu.be',
  'tiktok.com',
  'facebook.com',
  'fb.watch',
  'instagram.com',
  'vimeo.com',
] as const;

const MAX_URL_LENGTH = 2048;

const isSupportedHostname = (hostname: string, domain: string): boolean => {
  return hostname === domain || hostname.endsWith(`.${domain}`);
};

const normalizeInput = (url: string): string => {
  const trimmed = url.trim();

  if (!trimmed) {
    return '';
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
};

const parseSupportedUrl = (url: string): URL | null => {
  const normalized = normalizeInput(url);

  if (!normalized || normalized.length > MAX_URL_LENGTH) {
    return null;
  }

  try {
    const parsed = new URL(normalized);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }

    if (parsed.username || parsed.password) {
      return null;
    }

    const hostname = parsed.hostname.toLowerCase();

    return SUPPORTED_DOMAINS.some((domain) => isSupportedHostname(hostname, domain))
      ? parsed
      : null;
  } catch {
    return null;
  }
};

export const isValidUrl = (url: string): boolean => {
  return parseSupportedUrl(url) !== null;
};

export const sanitizeUrl = (url: string): string => {
  return parseSupportedUrl(url)?.toString() ?? '';
};