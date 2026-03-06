import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, '../data/sales_data.csv')
MODEL_OUT_PATH = os.path.join(BASE_DIR, '../backend/model.joblib')

def train_model():
    print("Membaca dataset...")
    try:
        df = pd.read_csv(DATA_PATH)
    except FileNotFoundError:
        print(f"[ERROR] File dataset tidak ditemukan di: {DATA_PATH}")
        return

    X = df[['jumlah_penjualan', 'harga', 'diskon']]
    y = df['status'].map({'Laris': 1, 'Tidak': 0})

    if y.isnull().any():
        missing_count = y.isnull().sum()
        print(f"[WARNING] Ditemukan {missing_count} baris dengan status tidak dikenal/kosong. Baris ini diabaikan.")
        mask = y.notnull()
        X = X[mask]
        y = y[mask]

    print("\n--- Distribusi Kelas Target ---")
    print(y.value_counts().rename(index={1: "Laris", 0: "Tidak"}))
    print("-----------\n")

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    print("Melatih model Random forest")
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"Evaluasi Selesai. Accuracy: {accuracy * 100:.2f}%\n")
    print("=== Classification Report ===")
    print(classification_report(y_test, y_pred, target_names=['Tidak', 'Laris']))
    print("=============================")

    os.makedirs(os.path.join(BASE_DIR, '../backend'), exist_ok=True)
    
    joblib.dump(model, MODEL_OUT_PATH)
    print(f"\nModel berhasil disimpan ke: {MODEL_OUT_PATH}")

if __name__ == "__main__":
    train_model()