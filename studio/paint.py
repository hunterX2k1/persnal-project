# python paint.py jobs.json : [{"name","prompt","seed","w","h"}]
import torch,time,json,sys,os
from diffusers import StableDiffusionXLPipeline,EulerDiscreteScheduler
torch.set_num_threads(4); t=time.time()
p=StableDiffusionXLPipeline.from_pretrained('cagliostrolab/animagine-xl-4.0',torch_dtype=torch.bfloat16)
p.load_lora_weights('ByteDance/SDXL-Lightning',weight_name='sdxl_lightning_8step_lora.safetensors'); p.fuse_lora(lora_scale=float(os.environ.get('LORA','.6'))); p.unload_lora_weights()
p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing',prediction_type='epsilon')
p.unet.to(memory_format=torch.channels_last); p.vae.to(torch.float32); p.vae.enable_tiling(); p.set_progress_bar_config(disable=True)
print('load',round(time.time()-t),flush=True)
NEG="lowres, bad anatomy, bad hands, extra fingers, missing fingers, text, watermark, signature, logo, blurry, jpeg artifacts, worst quality, low quality, sketch, simple background, chibi, child, multiple people, nsfw"
for j in json.load(open(sys.argv[1])):
    f=f"art/{j['name']}.png"
    if os.path.exists(f): continue
    t=time.time(); g=torch.Generator().manual_seed(j['seed'])
    lat=p(prompt=j['prompt'],negative_prompt=NEG,width=j.get('w',832),height=j.get('h',1216),num_inference_steps=j.get('steps',8),guidance_scale=j.get('cfg',1.5),generator=g,output_type='latent',callback_on_step_end=lambda s,i,ts,k:(print(' step',i,round(time.time()-t),flush=True),k)[1]).images
    with torch.no_grad(): im=p.vae.decode(lat.float()/p.vae.config.scaling_factor).sample
    p.image_processor.postprocess(im)[0].save(f); print('DONE',f,round(time.time()-t),'s',flush=True)
