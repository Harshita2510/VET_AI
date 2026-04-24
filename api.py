"""
Cattle Disease Detection API
==============================
Flask server that loads the trained model and serves predictions.

Requirements:
    pip install flask flask-cors tensorflow pillow numpy

Usage:
    python api.py

Endpoint:
    POST /predict
    Body: multipart/form-data  { image: <file> }
    Returns: JSON with disease, confidence, treatment in Hindi + English
"""

import os
import json
import io
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import tensorflow as tf

app = Flask(__name__)
CORS(app)

# ─── CONFIG ───────────────────────────────────────────────────────────────────
MODEL_PATH     = "cattle_disease_model.h5"
CLASS_IDX_PATH = "class_indices.json"
IMG_SIZE       = (224, 224)

# ─── DISEASE INFO (English + Hindi) ───────────────────────────────────────────
DISEASE_INFO = {
    "foot-and-mouth": {
        "name_en": "Foot and Mouth Disease (FMD)",
        "name_hi": "खुरपका-मुंहपका रोग (FMD)",
        "description_en": "A highly contagious viral disease affecting cloven-hoofed animals. Characterized by fever, blisters on mouth, feet, and teats.",
        "description_hi": "यह एक अत्यधिक संक्रामक वायरल बीमारी है जो खुर वाले पशुओं को प्रभावित करती है। मुंह, खुर और थन पर छाले होते हैं।",
        "severity": "High",
        "severity_hi": "गंभीर",
        "treatment_en": [
            "Isolate infected animals immediately to prevent spread",
            "Consult a veterinarian — antiviral supportive treatment may be prescribed",
            "Clean and disinfect wounds with diluted antiseptic solution",
            "Provide soft feed and clean drinking water",
            "Vaccinate healthy animals in the herd as prophylaxis",
            "Report to local animal husbandry department (government mandate in India)"
        ],
        "treatment_hi": [
            "संक्रमित पशुओं को तुरंत अलग करें",
            "पशु चिकित्सक से परामर्श लें — सहायक उपचार दिया जाएगा",
            "घावों को पतले एंटीसेप्टिक से साफ करें",
            "नरम चारा और साफ पानी दें",
            "स्वस्थ पशुओं को टीका लगवाएं",
            "स्थानीय पशुपालन विभाग को सूचित करें (भारत में अनिवार्य)"
        ],
        "color": "#FF5252",
        "icon": "🦠"
    },
    "healthy": {
        "name_en": "Healthy",
        "name_hi": "स्वस्थ",
        "description_en": "The animal appears to be in good health with no visible signs of disease.",
        "description_hi": "पशु स्वस्थ दिख रहा है, कोई बीमारी के संकेत नहीं हैं।",
        "severity": "None",
        "severity_hi": "कोई नहीं",
        "treatment_en": [
            "Continue regular feeding schedule with balanced nutrition",
            "Ensure clean water access at all times",
            "Maintain vaccination schedule (FMD, HS, BQ vaccines)",
            "Schedule routine veterinary check-up every 6 months",
            "Monitor for early signs of illness"
        ],
        "treatment_hi": [
            "नियमित संतुलित आहार जारी रखें",
            "हमेशा साफ पानी उपलब्ध रखें",
            "टीकाकरण कार्यक्रम बनाए रखें (FMD, HS, BQ टीके)",
            "हर 6 महीने में पशु चिकित्सक से जांच करवाएं",
            "बीमारी के शुरुआती संकेतों पर नजर रखें"
        ],
        "color": "#4CAF50",
        "icon": "✅"
    },
    "lumpy": {
        "name_en": "Lumpy Skin Disease (LSD)",
        "name_hi": "लम्पी स्किन डिजीज (LSD)",
        "description_en": "A viral disease causing fever and distinctive skin nodules/lumps across the body. Spread by blood-sucking insects.",
        "description_hi": "एक वायरल बीमारी जिसमें बुखार और पूरे शरीर पर गांठें बन जाती हैं। यह खून चूसने वाले कीड़ों से फैलती है।",
        "severity": "Moderate-High",
        "severity_hi": "मध्यम-गंभीर",
        "treatment_en": [
            "Isolate animal immediately — disease spreads via insects",
            "Consult veterinarian for antiviral + supportive therapy",
            "Use insect repellents and mosquito nets in the shelter",
            "Clean nodules/wounds with povidone-iodine solution",
            "Provide nutritious feed to boost immunity",
            "Vaccinate with Goatpox vaccine (cross-protection available)",
            "Report to local animal husbandry department"
        ],
        "treatment_hi": [
            "पशु को तुरंत अलग करें — बीमारी कीड़ों से फैलती है",
            "पशु चिकित्सक से एंटीवायरल उपचार लें",
            "आश्रय में मच्छर भगाने वाला और जाली लगाएं",
            "घावों को पोविडोन-आयोडीन से साफ करें",
            "रोग प्रतिरोधक क्षमता बढ़ाने के लिए पोषक आहार दें",
            "बकरी चेचक टीका लगवाएं (क्रॉस-प्रोटेक्शन उपलब्ध)",
            "स्थानीय पशुपालन विभाग को सूचित करें"
        ],
        "color": "#FF9800",
        "icon": "⚠️"
    }
}

# ─── LOAD MODEL ───────────────────────────────────────────────────────────────
class CompatibleDense(tf.keras.layers.Dense):
    @classmethod
    def from_config(cls, config):
        config = dict(config)
        # Some older/newer Keras builds serialize Dense with fields that are
        # not accepted everywhere during deserialization.
        config.pop("quantization_config", None)
        return super().from_config(config)


def load_compatible_model(model_path):
    try:
        return tf.keras.models.load_model(model_path, compile=False)
    except TypeError as exc:
        message = str(exc)
        if "Dense" not in message or "quantization_config" not in message:
            raise

        print(
            "Retrying model load with Dense compatibility shim for "
            "unsupported 'quantization_config'."
        )
        return tf.keras.models.load_model(
            model_path,
            compile=False,
            custom_objects={"Dense": CompatibleDense},
        )


print("Loading model...")
model = load_compatible_model(MODEL_PATH)

with open(CLASS_IDX_PATH, "r") as f:
    class_indices = json.load(f)

# Invert: {0: 'foot-and-mouth', 1: 'healthy', 2: 'lumpy'}
idx_to_class = {v: k for k, v in class_indices.items()}
print(f"Model loaded. Classes: {idx_to_class}")

# ─── HELPERS ──────────────────────────────────────────────────────────────────
def preprocess_image(img_bytes):
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    img = img.resize(IMG_SIZE)
    arr = np.array(img, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0)


def get_uploaded_images():
    files = request.files.getlist("images")
    if files:
        return [file for file in files if file and file.filename]

    single_file = request.files.get("image")
    if single_file:
        return [single_file]

    return []

# ─── ROUTES ───────────────────────────────────────────────────────────────────
@app.route("/", methods=["GET"])
def index():
    return jsonify(
        {
            "status": "ok",
            "message": "PashuSwasthya API is running.",
            "endpoints": {
                "health": "/health",
                "predict": "/predict",
            },
        }
    )


@app.route("/favicon.ico", methods=["GET"])
def favicon():
    return ("", 204)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": "cattle_disease_EfficientNetB3"})


@app.route("/predict", methods=["POST"])
def predict():
    files = get_uploaded_images()
    if not files:
        return jsonify({"error": "No image files provided"}), 400

    prediction_batches = []

    for file in files:
        img_bytes = file.read()

        try:
            img_tensor = preprocess_image(img_bytes)
        except Exception as e:
            return jsonify({"error": f"Invalid image: {str(e)}"}), 400

        prediction_batches.append(model.predict(img_tensor, verbose=0)[0])

    aggregated_preds = np.mean(np.stack(prediction_batches, axis=0), axis=0)
    class_idx = int(np.argmax(aggregated_preds))
    confidence = float(np.max(aggregated_preds))
    class_name = idx_to_class[class_idx]
    info = DISEASE_INFO.get(class_name, {})

    all_probs = {
        idx_to_class[i]: round(float(aggregated_preds[i]) * 100, 2)
        for i in range(len(aggregated_preds))
    }

    response = {
        "predicted_class": class_name,
        "confidence": round(confidence * 100, 2),
        "all_probabilities": all_probs,
        "disease_info": info,
        "low_confidence_warning": confidence < 0.65,
        "image_count": len(files),
    }

    return jsonify(response)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8080"))
    app.run(host="0.0.0.0", port=port, debug=False)
