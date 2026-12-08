#!/usr/bin/env python3
"""Entraîne un petit détecteur YOLO et l'exporte en ONNX pour le navigateur (hors ligne).
Usage : python3 entrainer.py dataset/data.yaml [epochs]
"""
import pathlib, sys
from ultralytics import YOLO

data = sys.argv[1]; epochs = int(sys.argv[2]) if len(sys.argv) > 2 else 80
m = YOLO('yolo11n.pt')
m.train(data=data, epochs=epochs, imgsz=640, batch=8, max_det=1000, mosaic=1.0, degrees=10, fliplr=0.5,
        hsv_h=0.1, hsv_s=0.7, hsv_v=0.4, workers=2, patience=30, device='cpu', project=str(pathlib.Path('runs').resolve()), name='comptage', exist_ok=True)
best = YOLO(str(pathlib.Path(m.trainer.best)))
print(best.val(data=data, max_det=1000))
best.export(format='onnx', imgsz=640, opset=12, simplify=True, dynamic=False)
