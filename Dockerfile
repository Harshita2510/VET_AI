FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY api.py .
COPY cattle_disease_model.h5 .
COPY class_indices.json .

EXPOSE 7860

CMD ["gunicorn", "api:app", "--bind", "0.0.0.0:7860", "--timeout", "120"]
