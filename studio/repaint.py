# repaint small parts of the same picture: mouth shapes and closed eyes
import torch,time,json,sys,os
from PIL import Image,ImageDraw,ImageFilter
from diffusers import StableDiffusionXLInpaintPipeline,EulerDiscreteScheduler
torch.set_num_threads(4); J=json.load(open(sys.argv[1])); src=Image.open(J['src']).convert('RGB'); x,y,s=J['crop']; N=J.get('n',768)
p=StableDiffusionXLInpaintPipeline.from_pretrained('cagliostrolab/animagine-xl-4.0',torch_dtype=torch.bfloat16)
p.load_lora_weights('ByteDance/SDXL-Lightning',weight_name='sdxl_lightning_8step_lora.safetensors'); p.fuse_lora(lora_scale=.6); p.unload_lora_weights()
p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing',prediction_type='epsilon'); p.unet.to(memory_format=torch.channels_last); p.vae.to(torch.float32); p.set_progress_bar_config(disable=True)
p.vae.config.force_upcast=False
_e,_d=p.vae.encode,p.vae.decode; p.vae.encode=lambda v,*a,**k:_e(v.float(),*a,**k)
crop=src.crop((x,y,x+s,y+s)).resize((N,N),Image.LANCZOS); k=N/s
for v in J['variants']:
    t=time.time(); m=Image.new('L',(N,N),0); d=ImageDraw.Draw(m)
    for cx,cy,rx,ry in v['mask']: d.ellipse([(cx-rx-x)*k,(cy-ry-y)*k,(cx+rx-x)*k,(cy+ry-y)*k],fill=255)
    lat=p(prompt=v['prompt'],negative_prompt='lowres, blurry, text, beard, extra mouth, worst quality',image=crop,mask_image=m,width=N,height=N,num_inference_steps=v.get('steps',10),strength=v.get('strength',.8),guidance_scale=v.get('cfg',2.2),generator=torch.Generator().manual_seed(v.get('seed',3)),output_type='latent').images
    with torch.no_grad(): im=p.vae.decode(lat.float()/p.vae.config.scaling_factor).sample if False else _d(lat.float()/p.vae.config.scaling_factor).sample
    im=p.image_processor.postprocess(im)[0]; soft=m.filter(ImageFilter.GaussianBlur(7*k/2))
    out=src.copy(); out.paste(Image.composite(im,crop,soft).resize((s,s),Image.LANCZOS),(x,y)); out.save(f"art/{v['name']}.png"); print('DONE',v['name'],round(time.time()-t),flush=True)
