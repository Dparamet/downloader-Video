export const SUPPORTED_DOMAINS = [
  'youtube.com', 'youtu.be', 'tiktok.com', 
  'facebook.com', 'fb.watch', 'instagram.com', 'vimeo.com'
];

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

export const isValidUrl = (url: string): boolean => {
  try {
    const parsed = new URL(normalizeInput(url));
    return SUPPORTED_DOMAINS.some((domain) => isSupportedHostname(parsed.hostname, domain));
  } catch {
    return false;
  }
};

export const sanitizeUrl = (url: string): string => {
  return normalizeInput(url).replace(/[<>"{}\s]/g, '');
};