import joblib
import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel
from scipy.special import softmax

# Load once at startup
model = joblib.load("attack_classifier.pkl")
vectorizer = joblib.load("tfidf_vectorizer.pkl")

app = FastAPI(title="Attack Payload Classifier")

# Map numeric labels to attack type names
LABEL_NAMES = {
    0: "benign",
    1: "sqli",
    2: "xss",
    3: "cmdi",
    4: "file_inclusion"
}

class PayloadRequest(BaseModel):
    payload: str

class PredictionResponse(BaseModel):
    type: str
    confidence: float

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/predict", response_model=PredictionResponse)
def predict(req: PayloadRequest):
    X = vectorizer.transform([req.payload])
    
    # LinearSVC doesn't have predict_proba, use decision_function + softmax
    scores = model.decision_function(X)[0]
    probs = softmax(scores)

    idx = int(np.argmax(probs))
    label = int(model.classes_[idx])

    return {
        "type": LABEL_NAMES.get(label, f"unknown_{label}"),
        "confidence": float(probs[idx])
    }
