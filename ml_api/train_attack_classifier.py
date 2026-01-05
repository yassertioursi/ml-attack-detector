import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.svm import LinearSVC
from sklearn.metrics import classification_report, confusion_matrix

# ----------------------------------
# 1. Load dataset
# ----------------------------------
df = pd.read_csv("dataset.csv", names=["payload", "label"], dtype=str)

# Remove rows where label is not numeric (like headers)
df = df[df["label"].str.isdigit()]

# Convert label to int
df["label"] = df["label"].astype(int)

X = df["payload"].astype(str)
y = df["label"]

# ----------------------------------
# 2. Stratified split
# ----------------------------------
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# ----------------------------------
# 3. TF-IDF char n-grams
# ----------------------------------
vectorizer = TfidfVectorizer(
    analyzer="char",
    ngram_range=(3,6),
    min_df=3,
    max_df=0.95,
    sublinear_tf=True
)

X_train_vec = vectorizer.fit_transform(X_train)
X_test_vec = vectorizer.transform(X_test)

# ----------------------------------
# 4. Train classifier
# ----------------------------------
model = LinearSVC(class_weight="balanced", random_state=42)
model.fit(X_train_vec, y_train)

# ----------------------------------
# 5. Evaluation
# ----------------------------------
y_pred = model.predict(X_test_vec)

print("\n=== Classification Report ===\n")
print(classification_report(
    y_test,
    y_pred,
    target_names=["Benign","SQL Injection","XSS","Command Injection","File Inclusion"]
))

print("\n=== Confusion Matrix ===\n")
print(confusion_matrix(y_test, y_pred))

# ----------------------------------
# 6. Save model + vectorizer
# ----------------------------------
joblib.dump(model, "attack_classifier.pkl")
joblib.dump(vectorizer, "tfidf_vectorizer.pkl")

print("\n[+] Model and vectorizer saved!")
