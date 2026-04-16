import logging
import os
from typing import Any
from urllib.parse import urlparse

from fastapi import FastAPI, HTTPException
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

    # คอนฟิกแบบเซียน: ขอคุณภาพดีสุด, ไม่โหลดไฟล์ลงเซิร์ฟเวอร์เรา, และปิดแจ้งเตือนรกๆ
    ydl_opts = {
        "format": "bestvideo*+bestaudio/best",
        "quiet": True,
        "skip_download": True,
        "no_warnings": True,
        "noplaylist": True,
        "socket_timeout": 10,
        "retries": 2,
    }
    
    try:
        # สั่ง yt-dlp ลุย!
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            # extract_info แบบ download=False คือเคล็ดวิชาล้วงข้อมูลโดยไม่โหลดไฟล์
            info = ydl.extract_info(safe_url, download=False)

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