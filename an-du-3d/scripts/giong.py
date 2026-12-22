#!/usr/bin/env python3
"""Doc lai cac canh ma may nghe (Whisper) chep lai lech, giu nguyen do dai nen hinh khong phai dung lai theo moc.
  giong.py DU_AN              tim canh nghi lo (nguong khop 85%), doc lai toi da 7 ban moi canh, ghep ban khop nhat
  giong.py DU_AN a2,c3        chi doc lai cac canh neu ten
Can: video-studio da chay setup.sh --dich va lay_whisper.py medium.
Ban cu giu o build/audio_goc/; file .sha256 canh no ghi ban da ghep, tieng doc lai bang tts.py thi luu ban goc moi. Day la chi bao cua may: nguoi van phai nghe lai truoc khi dang."""
import hashlib, json, shutil, subprocess as sp, sys
from pathlib import Path
import numpy as np
import soundfile as sf
P = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(Path(__file__).resolve().parent))
from timvs import video_studio
V = video_studio(); sys.path.insert(0, str(V / 'scripts'))
import tts as T, kiem_giong as K
from faster_whisper import WhisperModel
W = WhisperModel(str(K.STUDIO_HOME / '.tools/whisper/medium'), compute_type='int8')

def nghe(f):
    pcm = sp.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    s = list(W.transcribe(np.frombuffer(pcm, np.float32), language='vi', beam_size=5, condition_on_previous_text=False)[0])
    return ' '.join(x.text.strip() for x in s), float(np.mean([x.avg_logprob for x in s])) if s else -9

def khoang(x, sr):
    w = sr // 100; n = len(x) // w; r = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1)); i = np.flatnonzero(r > .03 * np.percentile(r, 95))
    return i[0] * w, min(len(x), (i[-1] + 1) * w)

def ghep_vao(goc, moi, ra):
    """dat ban moi vao dung khe cua ban goc: cung diem bat dau, cung do dai file, cung do to"""
    o, sr = sf.read(goc, dtype='float32'); n, sr2 = sf.read(moi, dtype='float32'); assert sr == sr2
    a0, a1 = khoang(o, sr); b0, b1 = khoang(n, sr); tempo = float(np.clip((b1 - b0) / (a1 - a0), .9, 1.12)); tam = P / 'build/takes'
    sf.write(tam / 'seg.wav', n[max(0, b0 - sr // 100):b1 + sr * 4 // 100], sr)
    sp.run(['ffmpeg', '-v', 'error', '-y', '-i', tam / 'seg.wav', '-af', f'atempo={tempo:.4f}', tam / 'st.wav'], check=True)
    s, _ = sf.read(tam / 'st.wav', dtype='float32'); out = np.zeros_like(o); at = max(0, a0 - sr // 100); L = min(len(s), len(o) - at); out[at:at + L] = s[:L]
    rms = lambda v: np.sqrt((v[np.abs(v) > .02] ** 2).mean())
    out *= float(np.clip(rms(o) / rms(out), .7, 1.4)); f = sr // 100; out[-f:] *= np.linspace(1, 0, f); sf.write(ra, np.clip(out, -1, 1), sr)

def ma(f): return hashlib.sha256(f.read_bytes()).hexdigest()

def main():
    tl = json.loads((P / 'timeline.json').read_text(encoding='utf-8')); C = {s['id']: s for s in tl['scenes']}
    bak = P / 'build/audio_goc'; (P / 'build/takes').mkdir(parents=True, exist_ok=True); bak.mkdir(exist_ok=True)
    diem = lambda i, f: (lambda h: (K.so_loi(C[i]['narration'], h[0], .85)[0], h[1], h[0]))(nghe(f))
    ids = sys.argv[2].split(',') if len(sys.argv) > 2 else [i for i in C if K.so_loi(C[i]['narration'], nghe(P / f'audio/{i}.wav')[0], .85)[2]]
    if not ids: print('Khong canh nao bi nghi.'); return
    m = T.load_tts()
    for i in ids:
        goc = bak / f'{i}.wav'; dang = P / f'audio/{i}.wav'; dau = bak / f'{i}.sha256'
        # tieng hien tai khong phai ban da ghep lan truoc: loi doc da doi hoac doc lai, ban goc cu het dung
        if not goc.exists() or not dau.exists() or dau.read_text() != ma(dang): shutil.copy(dang, goc)
        best = (*diem(i, goc), goc); d0 = C[i]['duration']
        for k in range(1, 8):
            if best[0] == 1 and best[1] > -.25: break
            f = P / f'build/takes/{i}_{k}.wav'; T.synth(m, C[i]['narration'], C[i]['voice'], f, C[i]['speed'])
            if C[i].get('rut_lang'): T.rut_lang(f, C[i]['rut_lang'])
            if abs(T.wav_duration(f) / d0 - 1) > .12: continue
            x = (*diem(i, f), f)
            if (round(x[0], 2), x[1]) > (round(best[0], 2), best[1]): best = x
        if best[3] != goc: ghep_vao(goc, best[3], dang)
        else: shutil.copy(goc, dang)
        dau.write_text(ma(dang))
        print(f'{i}: khop {best[0]:.0%} {"(giu ban goc)" if best[3] == goc else "(da thay)"} | {best[2]}', flush=True)
    inp, parts, chain = [], [], []
    for j, sc in enumerate(tl['scenes']):
        inp += ['-i', str(P / sc['audio'])]
        if sc['pause_before'] > 0: parts.append(f"aevalsrc=0:d={sc['pause_before']}:s=48000[g{j}]"); chain.append(f'[g{j}]')
        chain.append(f'[{j}:a]')
    fc = ''.join(p + ';' for p in parts) + ''.join(chain) + f'concat=n={len(chain)}:v=0:a=1[out]'
    sp.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-map', '[out]', str(P / 'voiceover.wav')], check=True)
    print('Xong. Chay: chay.py DU_AN moc  (tinh lai moc tung tieng), roi nghe voiceover.wav.')
main()
