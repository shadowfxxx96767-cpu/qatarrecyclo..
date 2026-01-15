# ai_server.py
from fastapi import FastAPI, UploadFile, File
from transformers import DetrImageProcessor, DetrForObjectDetection
from PIL import Image
import torch
import io

app = FastAPI()

processor = DetrImageProcessor.from_pretrained("facebook/detr-resnet-50")
model = DetrForObjectDetection.from_pretrained("facebook/detr-resnet-50")

@app.post("/detect")
async def detect_image(file: UploadFile = File(...)):
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    inputs = processor(images=image, return_tensors="pt")
    outputs = model(**inputs)

    target_sizes = torch.tensor([image.size[::-1]])
    results = processor.post_process_object_detection(
        outputs, target_sizes=target_sizes, threshold=0.7
    )[0]

    detections = []
    for score, label in zip(results["scores"], results["labels"]):
        detections.append({
            "label": model.config.id2label[label.item()],
            "confidence": round(score.item(), 2)
        })

    return {"detections": detections}
