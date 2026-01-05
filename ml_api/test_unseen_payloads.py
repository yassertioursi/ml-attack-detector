import joblib

# Load trained model + vectorizer
model = joblib.load("attack_classifier.pkl")
vectorizer = joblib.load("tfidf_vectorizer.pkl")

# Label mapping
labels = {
    0: "Benign",
    1: "SQL Injection",
    2: "XSS",
    3: "Command Injection",
    4: "File Inclusion"
}

# 5 unseen payloads
payloads = [
    "ls -l",
    "UNION SELECT username, password ",
    "<img src=x onerror=alert(1)>",
    "name=test; whoami",
    "../../etc/passwl"
]

# Vectorize
X = vectorizer.transform(payloads)

# Predict
predictions = model.predict(X)

# Confidence (distance from hyperplane)
scores = model.decision_function(X)

# Print results
for i, payload in enumerate(payloads):
    pred_label = predictions[i]
    confidence = max(scores[i]) if scores.ndim > 1 else scores[i]

    print("=" * 60)
    print(f"Payload     : {payload}")
    print(f"Prediction  : {labels[pred_label]}")
    print(f"Confidence  : {confidence:.4f}")
