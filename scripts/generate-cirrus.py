"""Generate an original, horizontally seamless cirrus-opacity sprite.
Development only: Python + NumPy + Pillow. No dependency at web runtime.
All seed values, noise interpolation and shape rules are authored here.
"""
from pathlib import Path
import numpy as np
from PIL import Image

W,H=1024,512
rng=np.random.default_rng(231426)
y,x=np.mgrid[0:H,0:W].astype(np.float32)
# Tileable directional value noise; periodic X prevents joins while moving.
def noise(nx,ny,xx=x,yy=y):
    grid=rng.random((ny,nx),dtype=np.float32)
    px=xx/W*nx;py=yy/H*ny
    a=np.floor(px).astype(int);b=np.floor(py).astype(int)
    u=px-a;v=py-b
    u=u*u*(3-2*u);v=v*v*(3-2*v)
    return ((1-u)*grid[b%ny,a%nx]+u*grid[b%ny,(a+1)%nx])*(1-v)+((1-u)*grid[(b+1)%ny,a%nx]+u*grid[(b+1)%ny,(a+1)%nx])*v

# Long sheared fibers and low-frequency irregular cloud envelopes.
warp=noise(4,4)*54+noise(9,7)*21
yy=y+warp+18*np.sin(x/W*2*np.pi)
macro=noise(4,5,x,yy)
strand=.56*noise(7,32,x,yy)+.26*noise(13,65,x,yy)+.12*noise(26,117,x,yy)+.06*noise(60,180,x,yy)
body=np.clip((macro-.37)*2.4,0,1)
fibers=np.clip((strand-.46)*3.5,0,1)**1.5
alpha=np.clip((body*fibers*.72+np.maximum(macro-.71,0)*.32),0,.62)
# Fade upper and lower edges for layered parallax without visible seams.
fade=np.maximum(0,np.sin(np.pi*np.clip(y/(H-1),0,1)))**.85
alpha*=fade
arr=np.zeros((H,W,4),dtype=np.uint8)
arr[:,:,:3]=[249,252,255]
arr[:,:,3]=np.uint8(alpha*255+.5)
out=Path(__file__).resolve().parents[1]/'assets/clouds/cirrus.png'
Image.fromarray(arr).save(out,optimize=True)
print(out, out.stat().st_size)
