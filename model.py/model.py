import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import accuracy_score, classification_report

# 1️⃣ Dataset Load
df = pd.read_csv("Phishing_Email.csv")

print("Dataset Preview:")
print(df.head())

print("\nColumns in Dataset:")
print(df.columns)

# 2️⃣ Column names ke hisaab se update karna hoga
# Agar column name alag ho to mujhe bata dena

text_column = df.columns[0]   # First column (Email text)
label_column = df.columns[1]  # Second column (Label)

# 3️⃣ Text ko numbers me convert karo
vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(df[text_column])
y = df[label_column]

# Agar label text me ho (like phishing/safe), to map karenge
if y.dtype == "object":
    y = y.map({y.unique()[0]: 0, y.unique()[1]: 1})

# 4️⃣ Train-Test Split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# 5️⃣ Dummy Model
dummy_model = DummyClassifier(strategy="most_frequent")
dummy_model.fit(X_train, y_train)

# 6️⃣ Prediction
y_pred = dummy_model.predict(X_test)

# 7️⃣ Result
print("\n===== DUMMY MODEL RESULT =====")
print("Accuracy:", accuracy_score(y_test, y_pred))
print("\nClassification Report:\n")
print(classification_report(y_test, y_pred))