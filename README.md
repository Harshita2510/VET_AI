# 🐄 PashuSwasthya — Cattle Disease Detection System

AI-powered app for farmers to detect cattle diseases (Foot & Mouth, Lumpy Skin Disease, or Healthy) from photos, with treatment advice in **Hindi and English**.

---

## 📁 Project Structure

```
cattle_disease_model/
├── train_model.py          ← ML model training script
├── api.py                  ← Flask backend API
├── README.md               ← This file
└── ReactNativeApp/
    ├── App.js              ← React Native app (full UI)
    ├── package.json
    └── app.json
```

---

## STEP 1 — Download the Dataset

1. Go to Kaggle: https://www.kaggle.com/datasets/search?q=cows+disease
   (Search "Cows Dataset foot-and-mouth lumpy" — it's the one with 3244 images)
2. Download and extract it so the folder structure looks like:

```
data/
  foot-and-mouth/   (746 images)
  healthy/          (1291 images)
  lumpy/            (1207 images)
```

3. Put the `data/` folder next to `train_model.py`

---

## STEP 2 — Train the ML Model

### Requirements
```bash
pip install tensorflow pillow numpy scikit-learn matplotlib seaborn
```

### Run Training
```bash
python train_model.py
```

**What it does:**
- Uses EfficientNetB3 pretrained on ImageNet (transfer learning)
- Phase 1: Trains only the classification head (10 epochs)
- Phase 2: Fine-tunes the top 20% of EfficientNetB3 layers (20 epochs)
- Handles class imbalance with computed class weights
- Saves best model automatically based on val_accuracy

**Expected output:**
- `cattle_disease_model.h5` — the trained model
- `class_indices.json` — class mapping
- `confusion_matrix.png` — evaluation chart
- `training_curves.png` — accuracy/loss curves

**Expected accuracy: ~90–95%** on validation set

> Training takes ~20–40 min on GPU (much longer on CPU).
> Recommended: Use Google Colab (free GPU) or Kaggle Notebooks.

### Run on Google Colab (Recommended)
1. Go to https://colab.research.google.com
2. Upload `train_model.py`
3. Mount Google Drive or upload dataset
4. Run `!python train_model.py`
5. Download the resulting `cattle_disease_model.h5`

---

## STEP 3 — Run the Flask API

### Requirements
```bash
pip install flask flask-cors tensorflow pillow numpy
```

### Start the server
```bash
python api.py
```

Server starts at `http://0.0.0.0:5000`

**Test it:**
```bash
curl -X POST http://localhost:5000/predict \
  -F "image=@/path/to/cow_photo.jpg"
```

**Sample response:**
```json
{
  "predicted_class": "lumpy",
  "confidence": 94.3,
  "all_probabilities": {
    "foot-and-mouth": 2.1,
    "healthy": 3.6,
    "lumpy": 94.3
  },
  "disease_info": {
    "name_en": "Lumpy Skin Disease (LSD)",
    "name_hi": "लम्पी स्किन डिजीज (LSD)",
    "treatment_en": ["Isolate animal immediately...", "..."],
    "treatment_hi": ["पशु को तुरंत अलग करें...", "..."]
  },
  "low_confidence_warning": false
}
```

---

## STEP 4 — Run the React Native App

### Requirements
```bash
# Install Node.js (https://nodejs.org) then:
npm install -g expo-cli
```

### Setup
```bash
cd ReactNativeApp
npm install
```

### ⚠️ IMPORTANT — Update API URL
Open `App.js` and change line ~20:
```javascript
const API_URL = 'http://192.168.1.100:5000/predict';
```
Replace `192.168.1.100` with **your computer's local IP address**.

**Find your IP:**
- Windows: Run `ipconfig` -> look for IPv4 Address
- Mac/Linux: Run `ifconfig` or `ip addr`

Your phone and computer must be on the **same WiFi network**.

### Run the app
```bash
npx expo start
```

This opens a QR code in the terminal.

**On Android:**
1. Install **Expo Go** from Play Store
2. Scan the QR code

**On iOS:**
1. Install **Expo Go** from App Store
2. Scan the QR code with Camera app

---

## App Features

| Feature | Details |
|---------|---------|
| 🌐 Language | Hindi + English (toggle button) |
| 📷 Image input | Camera or Gallery |
| 🔍 Detection | 3 classes: FMD, Healthy, Lumpy |
| 📊 Confidence | Shows % for each class |
| 💊 Treatment | Step-by-step in both languages |
| 📞 Vet Helpline | 1962 (India Pashu Helpline) |
| ⚠️ Low confidence warning | Shown if model is uncertain |

---

## Improving Accuracy Further

If accuracy is below 90%:
1. **Add more data**: Augment the foot-and-mouth class (only 746 images)
2. **Try EfficientNetB4/B5**: Larger models = better accuracy
3. **Longer training**: Increase `EPOCHS_FINETUNE` to 30
4. **Test-time augmentation**: Average predictions over multiple crops

---

## Deployment (Production)

To deploy the API so it works from anywhere (not just local WiFi):

1. **Render.com** (free): Upload code -> deploy -> get public URL
2. **Railway.app** (free tier): Same
3. **AWS/GCP/Azure**: For production scale

Update `API_URL` in `App.js` to the public URL.

---

## Helplines (India)

- **Pashu Helpline**: 1962
- **ICAR-NIHSAD**: +91-755-2505401 (Bhopal -> MP Pashu Chikitsa)
- **State Veterinary Department**: Contact your district office

---

## License
Built for farmers. Free to use and modify.
