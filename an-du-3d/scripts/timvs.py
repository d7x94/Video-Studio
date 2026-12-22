"""Tim skill video-studio da cai."""
import os, sys
from pathlib import Path
SK = Path(__file__).resolve().parent.parent
def video_studio():
    for g in [os.environ.get("VIDEO_STUDIO", "")] + [str(p) for r in (SK.parent, Path.home() / ".claude/skills", Path("/mnt/skills")) if r.exists() for p in r.glob("**/video-studio")]:
        if g and (Path(g) / "scripts/tts.py").exists(): return Path(g)
    sys.exit("[LOI] Khong thay skill video-studio (can de long tieng). Cai kem skill do.")
