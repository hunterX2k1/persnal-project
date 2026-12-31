# jobs: gen (whole picture) or ext (keep the face, paint a wider canvas with a hand)
import torch,time,json,sys,os
from PIL import Image,ImageDraw,ImageFilter
from diffusers import StableDiffusionXLPipeline,StableDiffusionXLInpaintPipeline,EulerDiscreteScheduler
torch.set_num_threads(4)
p=StableDiffusionXLPipeline.from_pretrained('cagliostrolab/animagine-xl-4.0',torch_dtype=torch.bfloat16)
p.load_lora_weights('ByteDance/SDXL-Lightning',weight_name='sdxl_lightning_8step_lora.safetensors');p.fuse_lora(lora_scale=.6);p.unload_lora_weights()
p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing',prediction_type='epsilon')
p.unet.to(memory_format=torch.channels_last);p.vae.to(torch.float32);p.vae.enable_tiling();p.set_progress_bar_config(disable=True)
e,d=p.vae.encode,p.vae.decode;p.vae.encode=lambda v,*a,**k:e(v.float(),*a,**k)
q=StableDiffusionXLInpaintPipeline(**p.components);q.set_progress_bar_config(disable=True)
NEG="lowres, bad anatomy, bad hands, extra fingers, missing fingers, fused fingers, extra arms, text, watermark, blurry, faded, washed out, low contrast, worst quality, low quality, sketch, opaque glasses, multiple people, child, nsfw"
print('load',flush=True)
for j in json.load(open(sys.argv[1])):
    f=f"art/{j['name']}.png"
    if os.path.exists(f):continue
    t=time.time();g=torch.Generator().manual_seed(j['seed']);W,H=j.get('w',896),j.get('h',1088)
    kw=dict(prompt=j['prompt'],negative_prompt=NEG,width=W,height=H,num_inference_steps=j.get('steps',9),guidance_scale=j.get('cfg',2.5),generator=g,output_type='latent')
    if 'src' in j:
        s=Image.open(j['src']).convert('RGB');k=j['scale'];s=s.resize((round(s.width*k),round(s.height*k)),Image.LANCZOS);ox,oy=j['at']
        im=Image.new('RGB',(W,H),tuple(j['bg']));im.paste(s,(ox,oy));m=Image.new('L',(W,H),255);dr=ImageDraw.Draw(m)
        for x0,y0,x1,y1 in j['keep']:dr.rounded_rectangle([x0*k+ox,y0*k+oy,x1*k+ox,y1*k+oy],60,fill=0)
        m=m.filter(ImageFilter.GaussianBlur(6));lat=q(image=im,mask_image=m,strength=j.get('strength',.93),**kw).images
    else:lat=p(**kw).images
    with torch.no_grad():o=d(lat.float()/p.vae.config.scaling_factor).sample
    o=p.image_processor.postprocess(o)[0]
    if 'src' in j:o=Image.composite(o,im,m)
    o.save(f+'.tmp.png');os.rename(f+'.tmp.png',f);print('DONE',f,round(time.time()-t),flush=True)
