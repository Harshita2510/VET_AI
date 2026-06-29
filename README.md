# VETAI - Cattle Disease Detection App

VETAI is an AI-assisted cattle health screening project. Farmers can upload one or more cattle photos, receive a disease prediction, view confidence scores, read treatment guidance in Hindi or English, and ask follow-up care questions through a Gemini-powered assistant.

This repository contains:

- A Flask + TensorFlow prediction API in [api.py](api.py)
- A React Native / Expo mobile and web app in [mobile/App.js](mobile/App.js)
- A trained Keras model file, `cattle_disease_model.h5`
- Deployment files for Hugging Face Spaces, Render, and local development

## Features

- Multi-photo cattle disease screening
- Classes: `foot-and-mouth`, `healthy`, `lumpy`
- Hindi and English UI
- Treatment steps and severity labels
- Follow-up AI Q&A using Gemini
- Runs as an Expo mobile app and as an Expo web app
- Public deployment friendly: Hugging Face backend + Render static frontend

## Project Structure

```text
VET_AI_Final/
├── api.py                       Flask API for prediction and follow-up chat
├── cattle_disease_model.h5      Trained TensorFlow/Keras model
├── class_indices.json           Model class mapping
├── requirements.txt             Python backend dependencies
├── Dockerfile                   Hugging Face Docker Space backend deployment
├── render.yaml                  Optional Render backend blueprint
├── run_api.sh                   Local backend helper script
├── mobile/
│   ├── App.js                   Expo app UI and API calls
│   ├── index.js                 Expo entry point
│   ├── app.json                 Expo config
│   ├── package.json             Mobile/web frontend dependencies
│   └── package-lock.json
└── README.md
```

## Dataset

The model was trained for cattle disease image classification with three folders/classes:

```text
data/
├── foot-and-mouth/
├── healthy/
└── lumpy/
```

Dataset source used during development:

- Kaggle cattle/cow disease image datasets
- Search page: https://www.kaggle.com/datasets/search?q=cows+disease
- Target classes used by this app: Foot and Mouth Disease, Healthy, Lumpy Skin Disease

The dataset itself is not committed to this repository because image datasets can be large. The local `.gitignore` excludes:

```text
data/
data.zip
```

The trained model artifact used by the API is:

```text
cattle_disease_model.h5
```

## Model Outputs

The backend returns:

- `predicted_class`: final predicted class
- `confidence`: highest class probability as a percentage
- `all_probabilities`: all class probabilities
- `disease_info`: bilingual disease description, severity, and treatment guidance
- `low_confidence_warning`: true when confidence is below threshold
- `image_count`: number of photos analyzed

## Backend API

Base URL for local development:

```text
http://localhost:8080
```

Base URL for current deployed Hugging Face backend:

```text
https://harshitab-vetai-api.hf.space
```

### Health

```bash
curl http://localhost:8080/health
```

Example response:

```json
{
  "model": "cattle_disease_EfficientNetB3",
  "status": "ok"
}
```

### Predict

Single image:

```bash
curl -X POST http://localhost:8080/predict \
  -F "image=@/path/to/cow_photo.jpg"
```

Multiple images:

```bash
curl -X POST http://localhost:8080/predict \
  -F "images=@/path/to/front.jpg" \
  -F "images=@/path/to/side.jpg" \
  -F "images=@/path/to/closeup.jpg"
```

Example response:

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
    "severity": "Moderate-High",
    "severity_hi": "मध्यम-गंभीर"
  },
  "low_confidence_warning": false,
  "image_count": 1
}
```

### Follow-Up AI Chat

The follow-up endpoint uses Gemini. It requires `GEMINI_API_KEY` in the backend environment.

```bash
curl -X POST http://localhost:8080/follow-up \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What should I do next?",
    "analysis": {
      "predicted_class": "lumpy",
      "confidence": 94.3
    },
    "history": [],
    "lang": "en"
  }'
```

Example response:

```json
{
  "answer": "Isolate the animal, monitor symptoms, and contact a veterinarian...",
  "provider": "gemini",
  "model": "gemini-2.5-flash"
}
```

## Environment Variables

Backend:

```text
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
PORT=8080
```

Frontend:

```text
EXPO_PUBLIC_API_URL=https://harshitab-vetai-api.hf.space
```

Security notes:

- Never commit `.env`.
- Never put Gemini keys in `mobile/App.js`.
- Add Gemini keys only as backend secrets on Hugging Face or Render.
- If a key is accidentally exposed, revoke it and create a new one.

## Local Setup

Recommended Node version:

```text
Node 20
```

If using `nvm`:

```bash
nvm use 20
```

### 1. Install Frontend Dependencies

From the repository root:

```bash
cd mobile
npm install
```

### 2. Install Backend Dependencies

Create a virtual environment:

```bash
python3 -m venv vetai-env
source vetai-env/bin/activate
pip install -r requirements.txt
```

### 3. Configure Backend Secrets

Create `.env` in the repo root for local development:

```text
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

The prediction endpoint works without Gemini. Gemini is only needed for the follow-up AI chat.

### 4. Run Backend

From the repository root:

```bash
./run_api.sh
```

The API should run at:

```text
http://localhost:8080
```

### 5. Run Frontend Web App

In another terminal, from the repository root:

```bash
npm run web
```

Open the localhost URL shown by Expo.

### 6. Run Mobile App

```bash
npm start
```

Then scan the Expo QR code using Expo Go on Android or iOS.

For phone testing, the phone and backend machine must be on the same Wi-Fi, and the mobile fallback API URL in [mobile/App.js](mobile/App.js) may need to match your computer's LAN IP.

## Deployment

Recommended deployment:

```text
Backend: Hugging Face Docker Space
Frontend: Render Static Site
```

This keeps the frontend always accessible as a static website while putting the TensorFlow backend on a platform designed for ML demos.

### Backend on Hugging Face Spaces

1. Create a Hugging Face Space.
2. Choose:

```text
SDK: Docker
Hardware: Free CPU
Visibility: Public
```

3. Upload these files to the Space:

```text
Dockerfile
README.md
api.py
requirements.txt
cattle_disease_model.h5
class_indices.json
```

4. Add secrets in Space settings:

```text
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

5. Restart or rebuild the Space.

Expected backend URL:

```text
https://harshitab-vetai-api.hf.space
```

Open the URL in a browser. You should see:

```json
{
  "status": "ok",
  "message": "PashuSwasthya API is running."
}
```

### Frontend on Render Static Site

1. Go to Render.
2. Create a new Static Site.
3. Connect the GitHub repository.
4. Use:

```text
Root directory: mobile
Build command: npm install && npx expo export --platform web
Publish directory: dist
```

5. Add frontend environment variable:

```text
EXPO_PUBLIC_API_URL=https://harshitab-vetai-api.hf.space
```

6. Deploy.

The Render Static Site URL is the public app link to share.

## Optional Render Backend

The repo also includes [render.yaml](render.yaml) for running the Flask API as a Render Web Service.

Build command:

```bash
pip install -r requirements.txt
```

Start command:

```bash
gunicorn api:app --bind 0.0.0.0:$PORT --timeout 120
```

Free Render web services can spin down after inactivity. Render Static Sites do not have the same backend sleep behavior.

## User Flow

1. Open the web or mobile app.
2. Upload one or more photos of the same animal.
3. Click `Analyze All Photos`.
4. View the final diagnosis, confidence, probabilities, and treatment steps.
5. Ask follow-up questions if Gemini is configured.

## Limitations

- This is a screening tool, not a veterinary diagnosis.
- Accuracy depends on training data quality and photo quality.
- Use clear cattle photos from multiple angles.
- For severe symptoms, contact a licensed veterinarian.

## Helplines

- India Pashu Helpline: `1962`
- Contact your local veterinary department for urgent disease reporting.

## License

Built for educational and farmer-assistance use. Review dataset and model licensing before commercial use.
