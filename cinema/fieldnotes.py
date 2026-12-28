"""Typeset the Fieldnotes cut of Keepsakes. Requires Pillow, FFmpeg and a serif font.

Run: python3 fieldnotes.py Keepsakes-Macro.mp4 Keepsakes-Fieldnotes.mp4
Use --font and --italic to specify your own local font pair.
"""
import argparse
from pathlib import Path
import subprocess
import tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter

# Start, end, left margin and space available in a 1920 x 960 frame.
# An asterisk sets a whole line in warm italic.
NOTES = [
    (3.63, 7.48, 92, 366, ['In this', '*simulation,', 'the hidden', 'shape emits', 'a pulse.']),
    (7.53, 11.40, 1500, 344, ['Sensors', 'outside', 'record the', 'waves', '*over time.']),
    (19.63, 23.38, 106, 375, ['A JEPA model', 'predicts the', '*missing', '*recordings.']),
    (23.43, 28.30, 1494, 386, ['A wave solver', '*refines', 'the shape', 'to match the', 'recordings.']),
    (38.85, 43.15, 56, 211, ['Each pin', 'we find', 'becomes', '*a note.']),
]


def typeset(lines, paths, limit):
    scale = 3
    pad = 40
    for size in range(62, 30, -1):
        fonts = [ImageFont.truetype(str(f), size*scale) for f in paths]
        if all(fonts[line.startswith('*')].getlength(line.strip('*')) <= limit*scale for line in lines):
            break
    leading = round(size * 1.106)
    dims = (limit + 2*pad, leading*len(lines) + pad*2)
    ink = Image.new('RGBA', (dims[0]*scale, dims[1]*scale))
    g = ImageDraw.Draw(ink)
    for i, line in enumerate(lines):
        emph = line.startswith('*')
        color = '#ffda99' if emph else '#fcf6eb'
        g.text((scale*pad, scale*(pad + i*leading + round(size*.84))),
               line.strip('*'), fill=color, font=fonts[emph], anchor='ls', stroke_width=1)
    halo = Image.new('RGBA', ink.size, (10, 7, 4, 0))
    alpha = ink.getchannel('A').filter(ImageFilter.GaussianBlur(9*scale)).point(lambda x: x*1.65)
    halo.putalpha(alpha)
    return pad, Image.alpha_composite(halo, ink).resize(dims, Image.Resampling.LANCZOS)


def make(src, dst, fonts, preview=False):
    with tempfile.TemporaryDirectory() as tmp:
        cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-i', str(src)]
        filters = ['[0:v]scale=1920:960:flags=lanczos,setsar=1[v0]']
        for i, (a, b, left, limit, lines) in enumerate(NOTES, 1):
            pad, art = typeset(lines, fonts, limit)
            path = Path(tmp) / f'{i}.png'
            art.save(path)
            y = {3: 710, 4: 580}.get(i, 480)
            pos = (left-pad, y-art.height//2)
            if preview:
                still = Path(tmp) / f'{i}.jpg'
                subprocess.run(['ffmpeg','-loglevel','error','-ss',str((a+b)/2),
                                '-i',str(src),'-vf','scale=1920:960','-frames:v','1',str(still)],check=True)
                f = Image.open(still).convert('RGBA')
                f.alpha_composite(art, pos)
                f.convert('RGB').save(dst.with_name(f'{dst.stem}-{i}.jpg'), quality=93)
            cmd += ['-framerate', '24', '-i', str(path)]
            # Cache one transparent page per passage rather than a full-size frame per sample.
            filters += [
                f'[{i}:v]format=rgba,loop=loop=-1:size=1:start=0,setpts=N/(24*TB),'
                f'fade=in:st={a}:d=0.38:alpha=1,fade=out:st={b-.44}:d=0.44:alpha=1[c{i}]',
                f"[v{i-1}][c{i}]overlay={pos[0]}:{pos[1]}:shortest=1:enable='between(t,{a},{b})'[v{i}]"
            ]
        if preview:
            return
        cmd += ['-filter_complex', ';'.join(filters), '-map', f'[v{len(NOTES)}]', '-map', '0:a:0',
                '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-maxrate', '12300k', '-bufsize', '16400k',
                '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', str(dst)]
        subprocess.run(cmd, check=True)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('input', type=Path)
    p.add_argument('output', type=Path)
    p.add_argument('--font', type=Path, default=Path('/System/Library/Fonts/NewYork.ttf'))
    p.add_argument('--italic', type=Path, default=Path('/System/Library/Fonts/NewYorkItalic.ttf'))
    p.add_argument('--preview', action='store_true', help='Make caption previews without encoding video')
    a = p.parse_args()
    if not a.font.is_file() or not a.italic.is_file():
        p.error('Supply --font and --italic paths to local TTF or OTF files.')
    if a.input.resolve() == a.output.resolve():
        p.error('Use different input and output files.')
    make(a.input, a.output, [a.font, a.italic], a.preview)


if __name__ == '__main__':
    main()
