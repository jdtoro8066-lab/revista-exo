#!/usr/bin/env python3
"""Prepare all playable videos in public/videos/diorama.zip for EXO Audiovisual.

Preserves the uploaded ZIP, original Diorama.mp4, and all existing entries.
Converts clips to browser-compatible H.264 + AAC, creates preview images, and
adds individual entries to lib/content.ts. Skips nonvideo/unsafe archive data.
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
import unicodedata
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ZIP = ROOT / "public/videos/diorama.zip"
DEST = ROOT / "public/videos/diorama-clips"
CATALOG = ROOT / "lib/content.ts"
MANIFEST = DEST / "manifest.json"
VIDEO_EXT = {".mp4", ".mov", ".webm", ".mkv", ".avi", ".m4v"}
BEGIN = "  // DIORAMA_ZIP_START"
END = "  // DIORAMA_ZIP_END"
MAX_FILES = 35
MAX_EXTRACT_BYTES = 1_500_000_000
MAX_OUTPUT_BYTES = 92_000_000


def run(args, timeout=420):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE,
                          stderr=subprocess.PIPE, timeout=timeout).stdout


def info(path):
    result = run(["ffprobe", "-v", "error", "-show_entries",
                  "format=duration:stream=codec_type,width,height",
                  "-of", "json", str(path)], 30)
    return json.loads(result)


def title_for(name, index):
    stem = Path(name).stem
    known_titles = {
        "AVE": "Diorama · Ave fantástica",
        "Baba_Yaga": "Diorama · Baba Yagá",
        "hoshei_el_inmortal": "Diorama · Koschéi el Inmortal",
        "lobo": "Diorama · Lobo Gris",
        "PRINCIPE_IVAN": "Diorama · Príncipe Iván",
        "vasilisa": "Diorama · Vasilisa",
        "turntable_scene_epic": "Diorama · Escena giratoria",
    }
    if stem in known_titles:
        return known_titles[stem]
    if stem.lower().startswith("grabación de pantalla"):
        return "Diorama · Grabación del proceso"
    clean = re.sub(r"[_-]+", " ", stem).strip()
    clean = re.sub(r"\s+", " ", clean)
    if clean.lower() in {"diorama", "video", "clip", "final", "export"}:
        return f"Diorama · Secuencia {index:02d}"
    return f"Diorama · {clean[:70]}"


def encode(src, output, height=720, crf=22):
    args = [
        "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
        "-i", str(src), "-map", "0:v:0", "-map", "0:a:0?",
        "-vf", f"scale=w='min(1280,iw)':h='min({height},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
        "-c:v", "libx264", "-preset", "medium", "-crf", str(crf),
        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "128k",
        "-map_metadata", "-1", str(output)
    ]
    run(args, timeout=850)


def poster(video, target):
    run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
         "-ss", "0.6", "-i", str(video), "-frames:v", "1",
         "-vf", "scale=640:-2", "-q:v", "3", str(target)], 90)


def prepare():
    if not ZIP.exists():
        raise SystemExit("ZIP missing: public/videos/diorama.zip")
    DEST.mkdir(parents=True, exist_ok=True)
    manifest = []
    skips = []
    with zipfile.ZipFile(ZIP) as archive:
        members = [entry for entry in archive.infolist()
                   if not entry.is_dir() and Path(entry.filename).suffix.lower() in VIDEO_EXT]
        members.sort(key=lambda x: unicodedata.normalize("NFKD", x.filename).casefold())
        if not members:
            raise SystemExit("ZIP contains no supported video formats: " + repr(archive.namelist()[:40]))
        if len(members) > MAX_FILES:
            raise SystemExit(f"Too many video entries: {len(members)}")
        if sum(entry.file_size for entry in members) > MAX_EXTRACT_BYTES:
            raise SystemExit("Archive contents too large to extract safely")
        print("Found videos in ZIP:", flush=True)
        for entry in members:
            print(f" - {entry.filename} ({entry.file_size:,} bytes)", flush=True)

        with tempfile.TemporaryDirectory() as temp:
            for index, entry in enumerate(members, 1):
                slug = f"diorama-zip-{index:02d}"
                output = DEST / (slug + ".mp4")
                thumb = DEST / (slug + ".jpg")
                src = Path(temp) / (slug + Path(entry.filename).suffix.lower())
                try:
                    # Never extract paths from ZIP directly (zip-slip prevention).
                    with archive.open(entry, "r") as source, src.open("wb") as destination:
                        shutil.copyfileobj(source, destination, length=1024 * 1024)
                    original_video = ROOT / "public/videos/Diorama.mp4"
                    if original_video.is_file() and src.stat().st_size == original_video.stat().st_size:
                        def digest(file):
                            h = hashlib.sha256()
                            with file.open("rb") as stream:
                                for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                                    h.update(chunk)
                            return h.digest()
                        if digest(src) == digest(original_video):
                            skips.append({"filename": entry.filename, "reason": "Already published as Diorama.mp4"})
                            print(f"DUPLICATE {entry.filename}: already in Audiovisual", flush=True)
                            continue
                    meta = info(src)
                    if not any(s.get("codec_type") == "video" for s in meta.get("streams", [])):
                        raise ValueError("No video stream")
                    encode(src, output)
                    if output.stat().st_size > MAX_OUTPUT_BYTES:
                        encode(src, output, height=480, crf=27)
                    if output.stat().st_size > MAX_OUTPUT_BYTES:
                        raise ValueError("Optimized video still too large")
                    try:
                        poster(output, thumb)
                    except Exception:
                        thumb.unlink(missing_ok=True)
                        thumb = None
                    duration = float(meta.get("format", {}).get("duration") or 0)
                    seconds = max(0, round(duration))
                    item = {
                        "id": slug,
                        "title": title_for(entry.filename, index),
                        "category": "Diorama · Video",
                        "description": f"Secuencia del proyecto Diorama de EXO. Archivo incluido en {ZIP.name}.",
                        "duration": f"{seconds // 60}:{seconds % 60:02d}" if seconds else "Video",
                        "thumbnail": f"/videos/diorama-clips/{thumb.name}" if thumb else "/videos/videoframe_9396.png",
                        "source": {"kind": "file", "src": f"/videos/diorama-clips/{output.name}"},
                        "original": entry.filename,
                        "originalBytes": entry.file_size,
                        "webBytes": output.stat().st_size,
                    }
                    manifest.append(item)
                    print(f"OK {entry.filename} -> {output.name}: {item['webBytes']:,} bytes", flush=True)
                except Exception as error:
                    output.unlink(missing_ok=True)
                    thumb.unlink(missing_ok=True) if thumb else None
                    skips.append({"filename": entry.filename, "reason": str(error)[:250]})
                    print(f"SKIPPED {entry.filename}: {error}", flush=True)
                finally:
                    src.unlink(missing_ok=True)

    if not manifest:
        raise SystemExit("Could not prepare any playable videos. Skips: " + repr(skips))

    CATALOG_TEXT = CATALOG.read_text(encoding="utf-8")
    # Reruns replace only previously generated video records.
    CATALOG_TEXT = re.sub(r"  // DIORAMA_ZIP_START.*?  // DIORAMA_ZIP_END\n", "",
                          CATALOG_TEXT, flags=re.DOTALL)
    entries = []
    for item in manifest:
        video = {key: item[key] for key in ("id", "title", "category", "description", "duration", "thumbnail", "source")}
        entries.append("  " + json.dumps(video, ensure_ascii=False, separators=(", ", ": ")) + ",")
    block = BEGIN + "\n" + "\n".join(entries) + "\n" + END + "\n"
    before = "  {\n    id: 'figuras-3d',"
    if before not in CATALOG_TEXT:
        raise SystemExit("Cannot find insertion point in lib/content.ts")
    CATALOG.write_text(CATALOG_TEXT.replace(before, block + before, 1), encoding="utf-8")
    MANIFEST.write_text(json.dumps({"videos": manifest, "skipped": skips}, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Registered {len(manifest)} videos. Skipped {len(skips)}. Original ZIP preserved.", flush=True)


if __name__ == "__main__":
    prepare()
