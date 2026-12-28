"""Make a looping README preview from the clean macro cut. Run with the movie as argument."""
import sys, subprocess
from PIL import Image, ImageDraw
from pathlib import Path
w,h=640,320
n=80
readers=[subprocess.Popen(
    ['ffmpeg','-v','error','-ss',str(3.72+start),'-i',sys.argv[1],'-vf','fps=9,scale=640:320:flags=lanczos:in_color_matrix=bt709','-pix_fmt','rgb24','-f','rawvideo','-frames:v',str(n),'-'],
    stdout=subprocess.PIPE) for start in (0,16,32)]
frames=[]
for i in range(n):
    out=Image.new('RGB',(1188,320))
    for k,reader in enumerate(readers):
        im=Image.frombytes('RGB',(w,h), reader.stdout.read(w*h*3))
        x=[175,526,946][k]-w//2
        if k==0: out.paste(im,(x,0))
        else:
            mask=Image.new('L',im.size,255)
            left=[0,352,707][k]-x
            d=ImageDraw.Draw(mask)
            d.rectangle((0,0,left-16,h),fill=0)
            for j in range(32):d.line((left-16+j,0,left-16+j,h),fill=j*8)
            out.paste(im,(x,0),mask)
    frames.append(out)
for r in readers:assert r.wait()==0
for i in range(1,6):frames.append(Image.blend(frames[n-1],frames[0],i/6))
folder=Path(__file__).parent
frames[0].save(folder/'reveal.webp', save_all=True,append_images=frames[1:],duration=[730]+[75]*(n-2)+[940]+[64]*5,loop=0,quality=77,method=3)
