# 🤖 Mini AI Sales Prediction System

Sistem prediksi status penjualan produk berbasis Machine Learning, dibangun dengan React JS, FastAPI, dan Scikit-learn.

![Python](https://img.shields.io/badge/Python-3.10+-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green?logo=fastapi)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react)
![Scikit-learn](https://img.shields.io/badge/Scikit--learn-1.0+-F7931E?logo=scikit-learn)

---

## 📋 Daftar Isi

- [Arsitektur Sistem](#-arsitektur-sistem)
- [Alur Data](#-alur-data)
- [Struktur Project](#-struktur-project)
- [Tech Stack](#-tech-stack)
- [Cara Menjalankan](#-cara-menjalankan)
- [API Documentation](#-api-documentation)
- [Design Decision](#-design-decision)
- [Asumsi](#-asumsi)
- [Screenshot](#-screenshot)

---

## 🏗 Arsitektur Sistem

```mermaid
graph TD
    subgraph Frontend [React JS Frontend]
        UI[User Interface / Dashboard]
    end
    subgraph Backend [FastAPI Backend]
        API[REST API + JWT Auth]
        MemCache[(Global Variable Cache)]
    end
    subgraph MachineLearning [ML & Data]
        Model[(model.joblib)]
        CSV[(sales_data.csv)]
        TrainScript[train.py]
    end
    %% Relasi Training (Offline)
    CSV -.->|1. Read & Preprocess| TrainScript
    TrainScript -.->|2. Train & Save| Model
    %% Relasi Online (API)
    UI <-->|3. HTTP Req/Res - Bearer Token| API
    
    %% Alur Data Sales
    API -->|4a. Check Data| MemCache
    API -->|4b. Read if Cache Empty| CSV
    CSV -.->|4c. Save to Memory| MemCache
    
    %% Alur Prediksi
    API -->|5. Load & Predict| Model
```

---

## 🔄 Alur Data

| Step | Deskripsi |
|------|-----------|
| **1. Training (Offline)** | `train.py` membaca `sales_data.csv`, melakukan preprocessing, melatih model Random Forest, lalu menyimpan model ke `backend/model.joblib` |
| **2. Login** | User mengirim `POST /login` → Backend memvalidasi dummy user → Mengembalikan JWT Bearer Token |
| **3. Get Data Sales** | Frontend mengirim `GET /sales` dengan Bearer Token → Backend mengecek memory cache → Jika kosong, baca CSV lalu simpan ke cache → Return JSON |
| **4. Prediksi** | Frontend mengirim `POST /predict` dengan input fitur → Backend load `model.joblib` → Prediksi → Return status `Laris` / `Tidak` |

---

## 📁 Struktur Project

```
project-root/
├── backend/
│   ├── main.py           # FastAPI app, endpoints, JWT auth
│   └── model.joblib      # Model ML hasil training (auto-generated)
├── data/
│   └── sales_data.csv    # Dataset penjualan
├── frontend/
│   ├── public/
│   └── src/
│       ├── App.jsx       # Komponen utama: login & dashboard
│       ├── main.jsx      # Entry point React
│       └── App.css
├── ml/
│   └── train.py          # Script training model ML
├── venv/                 # Python virtual environment
└── README.md
```

---

## 🛠 Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React JS 18, Axios, Vite |
| Backend | Python, FastAPI, PyJWT, Pydantic |
| Machine Learning | Scikit-learn, Pandas, Joblib |
| Auth | JWT (JSON Web Token) |

---

## 🚀 Cara Menjalankan

### Prasyarat
- Python 3.10+
- Node.js 18+
- npm atau yarn

---

### 1. Clone Repository

```bash
git clone https://github.com/username/repo-name.git
cd repo-name
```

---

### 2. Setup Virtual Environment Python

```bash
# Buat virtual environment
python -m venv venv

# Aktifkan (Windows)
venv\Scripts\activate

# Aktifkan (Mac/Linux)
source venv/bin/activate
```

---

### 3. Install Dependencies Python

```bash
pip install fastapi uvicorn pandas scikit-learn joblib PyJWT python-multipart python-dotenv
```

---

### 4. Training Model ML

> ⚠️ Langkah ini wajib dilakukan sebelum menjalankan backend!

```bash
python ml/train.py
```

Output yang diharapkan:
```
Membaca dataset...
--- Distribusi Kelas Target ---
Laris    3608
Tidak    1392
-----------
Melatih model Random Forest...
Evaluasi Selesai. Accuracy: 100.00%
Model berhasil disimpan ke: backend/model.joblib
```

---

### 5. Jalankan Backend

```bash
cd backend
uvicorn main:app --reload
```

Backend berjalan di: `http://127.0.0.1:8000`  
Swagger API Docs: `http://127.0.0.1:8000/docs`

---

### 6. Jalankan Frontend

Buka terminal baru:

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di: `http://localhost:5174`

---

### 7. Login

Gunakan kredensial berikut:

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

---

## 📖 API Documentation

Swagger UI tersedia otomatis di `http://127.0.0.1:8000/docs` setelah backend dijalankan.

### Endpoints

#### `POST /login`
Autentikasi user dan mendapatkan JWT token.

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

#### `GET /sales`
Mengambil seluruh data penjualan dari CSV.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "data": [
    {
      "product_id": "P00001",
      "product_name": "Produk 1",
      "jumlah_penjualan": 57,
      "harga": 26556,
      "diskon": 25,
      "status": "Tidak"
    }
  ]
}
```

---

#### `POST /predict`
Memprediksi status produk berdasarkan fitur input.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "jumlah_penjualan": 140,
  "harga": 84196,
  "diskon": 5
}
```

**Response:**
```json
{
  "prediksi_status": "Laris"
}
```

---

## 💡 Design Decision

### Backend
- **FastAPI** dipilih karena auto-generate Swagger docs, validasi input via Pydantic, dan performa tinggi
- **JWT Bearer Token** diimplementasikan pada semua endpoint terproteksi menggunakan `OAuth2PasswordBearer` + `Depends()` untuk clean dependency injection
- **Memory Cache (global variable)** digunakan untuk menghindari pembacaan CSV berulang pada setiap request ke `/sales`, meningkatkan efisiensi I/O
- **Environment variable** untuk `SECRET_KEY` agar mudah dikonfigurasi di berbagai environment

### Machine Learning
- **Random Forest** dipilih karena robust terhadap outlier, tidak memerlukan feature scaling, dan memberikan interpretabilitas via feature importance
- **Joblib** digunakan untuk serialisasi model karena lebih efisien daripada pickle untuk objek Numpy/Scikit-learn
- **Classification Report** (precision, recall, F1) digunakan sebagai evaluasi, bukan hanya accuracy, untuk gambaran performa yang lebih komprehensif
- **Pola training offline** — model dilatih sekali via `train.py` dan disimpan, lalu di-load oleh backend saat startup

### Frontend
- **Axios** digunakan untuk HTTP client karena syntax yang bersih dan interceptor support
- **Token disimpan di state + localStorage** untuk persistensi session sederhana sesuai scope technical test

---

## 📌 Asumsi

1. **Dummy user** digunakan untuk autentikasi (`admin` / `admin123`) sesuai instruksi soal
2. **Dataset bersifat sintetis** — akurasi model 100% bukan indikasi overfitting, melainkan karena pola dalam dataset deterministik dan tidak memiliki noise
3. **Single user system** — tidak ada manajemen multi-user karena di luar scope soal
4. **Model di-load saat server startup** — jika `model.joblib` belum ada, endpoint `/predict` akan mengembalikan error 500 dengan pesan yang jelas
5. **CORS** dikonfigurasi untuk `localhost:5174` (Vite default port) saja untuk keamanan

---

## 📸 Screenshot

### Login Page
![Login Page](./docs/screenshot-login.png)

### Dashboard
![Dashboard](./docs/screenshot-dashboard.png)

---

## 👤 Author

Dibuat sebagai bagian dari **Fullstack Technical Test**.