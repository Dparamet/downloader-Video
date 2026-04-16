import logging
import os
import re
from contextlib import closing
from typing import Any
from urllib import request
from urllib.parse import quote, urlparse

from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import yt_dlp

logger = logging.getLogger("bro_downloader")
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO").upper())

SUPPORTED_DOMAINS = (
    "youtube.com",
    "youtu.be",
    "tiktok.com",
    "facebook.com",
    "fb.watch",
    "instagram.com",
    "vimeo.com",
)


def _normalize_input_url(raw_url: str) -> str:
    trimmed = raw_url.strip()

    if not trimmed:
        return ""

    if len(trimmed) > 2048:
        return ""

    if "://" not in trimmed:
        trimmed = f"https://{trimmed}"

    return trimmed


def _is_supported_hostname(hostname: str) -> bool:
    hostname = hostname.lower()
    return any(hostname == domain or hostname.endswith(f".{domain}") for domain in SUPPORTED_DOMAINS)


def _sanitize_supported_url(raw_url: str) -> str:
    normalized = _normalize_input_url(raw_url)

    if not normalized:
        return ""

    parsed = urlparse(normalized)

    if parsed.scheme not in {"http", "https"}:
        return ""

    if not parsed.hostname or parsed.username or parsed.password:
        return ""

    if not _is_supported_hostname(parsed.hostname):
        return ""

    return parsed.geturl()


def _extract_direct_url(info: dict[str, Any]) -> str:
    direct_url = info.get("url")

    if isinstance(direct_url, str) and direct_url:
        return direct_url

    for stream in reversed(info.get("formats") or []):
        candidate = stream.get("url")
        if isinstance(candidate, str) and candidate:
            return candidate

    return ""


def _safe_download_filename(title: str) -> str:
    fallback = "downloaded-video"
    sanitized = re.sub(r"[\\/:*?\"<>|]+", "_", (title or "").strip())
    sanitized = re.sub(r"\s+", " ", sanitized).strip(" .")
    return (sanitized or fallback)[:180]


def _ascii_fallback_filename(filename: str) -> str:
    base, ext = os.path.splitext(filename)
    ascii_base = re.sub(r"[^A-Za-z0-9._ -]+", "_", base).strip(" ._") or "downloaded-video"
    ascii_base = re.sub(r"\s+", " ", ascii_base)
    ascii_ext = re.sub(r"[^A-Za-z0-9.]+", "", ext) or ".mp4"
    return f"{ascii_base}{ascii_ext}"


def _build_content_disposition(filename: str) -> str:
    ascii_filename = _ascii_fallback_filename(filename)
    utf8_filename = quote(filename, safe="")
    return f"attachment; filename=\"{ascii_filename}\"; filename*=UTF-8''{utf8_filename}"


def _extract_media_info(safe_url: str) -> dict[str, Any]:
    ydl_opts = {
        "format": "bestvideo*+bestaudio/best",
        "quiet": True,
        "skip_download": True,
        "no_warnings": True,
        "noplaylist": True,
        "socket_timeout": 10,
        "retries": 2,
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        return ydl.extract_info(safe_url, download=False)

# สร้างตัว API
app = FastAPI(title="BroDownloader API")

# กางโล่ CORS: อนุญาตให้หน้าบ้าน Next.js ยิงคำสั่งเข้ามาได้
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv(
            "BRO_DOWNLOADER_CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if origin.strip()
    ],
    allow_credentials=False,
    allow_methods=["POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)

# กำหนดหน้าตาของข้อมูลที่จะรับเข้ามา (รับแค่ url ที่เป็น Text)
class VideoRequest(BaseModel):
    url: str


@app.get("/health")
async def health_check():
    return {"status": "ok"}

# เส้นทาง API หลักของเรา
@app.post("/api/get-link")
async def get_video_link(req: VideoRequest):
    safe_url = _sanitize_supported_url(req.url)

    if not safe_url:
        raise HTTPException(status_code=400, detail="รองรับเฉพาะลิงก์วิดีโอจากแพลตฟอร์มที่กำหนด")

    try:
        info = _extract_media_info(safe_url)

        direct_url = _extract_direct_url(info)

        if not direct_url:
            raise HTTPException(status_code=502, detail="ไม่สามารถดึงลิงก์ดาวน์โหลดได้")
        
        # คืนค่ากลับไปให้หน้าบ้าน Next.js
        return {
            "status": "success",
            "title": info.get("title", "Bro's Video"),
            "direct_url": direct_url,
            "thumbnail": info.get("thumbnail")
        }
    except HTTPException:
        raise
    except yt_dlp.utils.DownloadError:
        logger.exception("yt-dlp download error for url=%s", safe_url)
        # ถ้าเว็บต้นทางบล็อก หรือลิงก์พัง ให้โยน Error กลับไปบอกหน้าบ้าน
        raise HTTPException(status_code=400, detail="ไม่สามารถประมวลผลลิงก์นี้ได้")
    except Exception:
        logger.exception("Unexpected error for url=%s", safe_url)
        raise HTTPException(status_code=500, detail="ระบบขัดข้องชั่วคราว")


@app.post("/api/download")
async def download_video(req: VideoRequest):
    safe_url = _sanitize_supported_url(req.url)

    if not safe_url:
        raise HTTPException(status_code=400, detail="รองรับเฉพาะลิงก์วิดีโอจากแพลตฟอร์มที่กำหนด")

    try:
        info = _extract_media_info(safe_url)
        direct_url = _extract_direct_url(info)

        if not direct_url:
            raise HTTPException(status_code=502, detail="ไม่สามารถดึงไฟล์วิดีโอได้")

        title = _safe_download_filename(info.get("title", "downloaded-video"))
        extension = info.get("ext") if isinstance(info.get("ext"), str) else "mp4"
        filename = f"{title}.{extension}"

        upstream_headers = info.get("http_headers") if isinstance(info.get("http_headers"), dict) else {}
        safe_upstream_headers = {
            str(key): str(value)
            for key, value in upstream_headers.items()
            if isinstance(key, str) and isinstance(value, str)
        }

        req_upstream = request.Request(direct_url, headers=safe_upstream_headers)
        upstream_response = request.urlopen(req_upstream, timeout=30)

        def stream_chunks():
            with closing(upstream_response):
                while True:
                    chunk = upstream_response.read(1024 * 512)
                    if not chunk:
                        break
                    yield chunk

        content_type = upstream_response.headers.get("Content-Type") or "application/octet-stream"

        response_headers = {
            "Content-Disposition": _build_content_disposition(filename),
            "Cache-Control": "no-store",
        }

        content_length = upstream_response.headers.get("Content-Length")
        if content_length:
            response_headers["Content-Length"] = content_length

        return StreamingResponse(stream_chunks(), media_type=content_type, headers=response_headers)
    except HTTPException:
        raise
    except yt_dlp.utils.DownloadError:
        logger.exception("yt-dlp download error for url=%s", safe_url)
        raise HTTPException(status_code=400, detail="ไม่สามารถประมวลผลลิงก์นี้ได้")
    except Exception:
        logger.exception("Unexpected download error for url=%s", safe_url)
        raise HTTPException(status_code=500, detail="ระบบขัดข้องชั่วคราว")