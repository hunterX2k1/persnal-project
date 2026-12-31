"""Cut a painted character out of its background: python cutout.py model.onnx picture.png mask.png  (ISNet-anime, Apache-2.0)"""
import sys, numpy as np, onnxruntime as ort
from PIL import Image
s = ort.InferenceSession(sys.argv[1]); im = Image.open(sys.argv[2]).convert("RGB")
x = np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255
y = s.run(None, {s.get_inputs()[0].name: ((x - [.485, .456, .406]) / 1.0).astype(np.float32).transpose(2, 0, 1)[None]})[0][0, 0]
y = (y - y.min()) / (y.max() - y.min()); Image.fromarray((y * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS).save(sys.argv[3])
