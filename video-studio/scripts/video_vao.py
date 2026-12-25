"""Doc video nguoi dung gui: khung da xoay, giai ma dung khi file hong, ghi ra khong de lai file do dang.

Dung chung cho cac script lam mo, ghep loi, phan tich, phu de (import, khong chay truc tiep):
  thong_so(path)      -> (rong, cao, fps) DA XOAY. Video quay doc bang dien thoai thuong luu khung ngang kem the xoay;
                         ffprobe tra kich thuoc luu, con ffmpeg tu xoay truoc moi bo loc va truoc khi xuat rawvideo.
                         Lay kich thuoc luu de cat khung raw thi hinh vo nat.
  da_xoay(stream)     -> (rong, cao) da xoay tu mot stream cua ffprobe -show_streams
  doc_khung(path,...) -> tung khung BGR. Dung bang ma 1 neu file hong giua chung: ffmpeg khong co -xerror van tra ma 0
                         khi bo khung loi, nen video ra ngan di ma khong ai biet.
  GhiHinh(...)        -> with GhiHinh(ra, w, h, fps, crf) as g: g.ghi(khung). Ghi vao file tam, xong het moi doi ten thanh ra;
                         ffmpeg loi hay script dung giua chung thi khong co file ra.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

# Muc can hoi ffprobe de biet goc xoay (the xoay nam o side data, file cu nam o tag rotate)
MUC_XOAY = "stream_side_data=rotation:stream_tags=rotate"
HONG = ("video hong giua chung (tai do, chep thieu?), khong doc het duoc hinh. Xin lai file goc; "
        "chap nhan mat doan hong thi ma hoa lai truoc: ffmpeg -i VAO -c:v libx264 -crf 16 -c:a aac RA.mp4 roi dung RA.mp4")


def da_xoay(s):
    w, h = int(s["width"]), int(s["height"])
    goc = next((x["rotation"] for x in s.get("side_data_list", []) if "rotation" in x), None)
    if goc is None:
        goc = s.get("tags", {}).get("rotate", 0)
    return (h, w) if round(float(goc or 0)) % 180 == 90 else (w, h)


def thong_so(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         f"stream=width,height,r_frame_rate:{MUC_XOAY}", "-of", "json", str(path)])
    ds = json.loads(out).get("streams")
    if not ds:
        sys.exit(f"[LOI] {path}: khong co luong hinh")
    a, b = ds[0]["r_frame_rate"].split("/")
    return (*da_xoay(ds[0]), float(a) / float(b))


def doc_khung(path, w, h, toi_da=None):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-xerror", "-i", str(path), "-an", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"],
                         stdout=subprocess.PIPE)
    n = 0
    try:
        while toi_da is None or n < toi_da:
            b = p.stdout.read(w * h * 3)
            if len(b) < w * h * 3:
                if p.wait() or b or not n:
                    sys.exit(f"[LOI] {path}: dung sau {n} khung: {HONG}")
                return
            yield np.frombuffer(b, np.uint8).reshape(h, w, 3).copy()
            n += 1
    finally:
        p.kill()
        p.stdout.close()
        p.wait()


class GhiHinh:
    def __init__(self, ra, w, h, fps, crf):
        self.ra = Path(ra)
        self.tam = self.ra.with_name(f".dang-ghi-{self.ra.name}")
        self.p = subprocess.Popen(
            ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps),
             "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", str(crf), "-pix_fmt", "yuv420p", str(self.tam)],
            stdin=subprocess.PIPE)

    def ghi(self, khung):
        self.p.stdin.write(khung.tobytes())

    def __enter__(self):
        return self

    def __exit__(self, loai, loi, tb):
        try:
            self.p.stdin.close()
        except BrokenPipeError:
            pass
        ma = self.p.wait()
        if loai is None and ma == 0:
            self.tam.replace(self.ra)
            return False
        self.tam.unlink(missing_ok=True)
        if loai is None or issubclass(loai, BrokenPipeError):
            sys.exit(f"[LOI] ffmpeg loi khi ghi {self.ra} (ma {ma})")
        return False
