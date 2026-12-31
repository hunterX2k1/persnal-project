"""Sharpen/enlarge a painting: python upscale.py weights.pth in.png out.png [out_scale]  (Real-ESRGAN anime 6B, BSD-3)"""
import sys,torch,numpy as np,torch.nn as nn,torch.nn.functional as F
from PIL import Image
class D(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__()
        for i in range(5):setattr(s,f'conv{i+1}',nn.Conv2d(n+i*g,g if i<4 else n,3,1,1))
    def forward(s,x):
        f=[x]
        for i in range(4):f.append(F.leaky_relu(getattr(s,f'conv{i+1}')(torch.cat(f,1)),.2))
        return s.conv5(torch.cat(f,1))*.2+x
class R(nn.Module):
    def __init__(s):super().__init__();s.rdb1,s.rdb2,s.rdb3=D(),D(),D()
    def forward(s,x):return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class N(nn.Module):
    def __init__(s):
        super().__init__();c=lambda a,b:nn.Conv2d(a,b,3,1,1);s.conv_first=c(3,64);s.body=nn.Sequential(*[R() for _ in range(6)]);s.conv_body=c(64,64);s.conv_up1=c(64,64);s.conv_up2=c(64,64);s.conv_hr=c(64,64);s.conv_last=c(64,3)
    def forward(s,x):
        l=lambda t:F.leaky_relu(t,.2);f=s.conv_first(x);f=f+s.conv_body(s.body(f));f=l(s.conv_up1(F.interpolate(f,scale_factor=2)));f=l(s.conv_up2(F.interpolate(f,scale_factor=2)));return s.conv_last(l(s.conv_hr(f)))
torch.set_num_threads(4);n=N();n.load_state_dict(torch.load(sys.argv[1],weights_only=True)['params_ema']);n.eval()
a=np.asarray(Image.open(sys.argv[2]).convert('RGB'),np.float32)/255;h,w=a.shape[:2];x=torch.from_numpy(a).permute(2,0,1)[None];o=np.zeros((h*4,w*4,3),np.float32);T=256;P=12
with torch.inference_mode():
    for y in range(0,h,T):
        for z in range(0,w,T):
            y0,z0,y1,z1=max(0,y-P),max(0,z-P),min(h,y+T+P),min(w,z+T+P);r=n(x[:,:,y0:y1,z0:z1])[0].permute(1,2,0).numpy();e,f=min(h,y+T),min(w,z+T);o[y*4:e*4,z*4:f*4]=r[(y-y0)*4:(e-y0)*4,(z-z0)*4:(f-z0)*4]
k=float(sys.argv[4]) if len(sys.argv)>4 else 4;im=Image.fromarray((o.clip(0,1)*255).astype(np.uint8));im.resize((int(w*k),int(h*k)),Image.LANCZOS).save(sys.argv[3])
