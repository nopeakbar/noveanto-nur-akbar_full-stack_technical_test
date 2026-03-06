from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel, Field
from dotenv import load_dotenv
import pandas as pd
import joblib
import jwt
import os
import datetime

load_dotenv()

app = FastAPI(title="Mini AI Sales Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5174", "http://127.0.0.1:5174"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, '../data/sales_data.csv')
MODEL_PATH = os.path.join(BASE_DIR, 'model.joblib')

SECRET_KEY = os.getenv("SECRET_KEY", "rahasia_goodeva_06032026")
ALGORITHM = "HS256"

cached_sales_data = None

try:
    model = joblib.load(MODEL_PATH)
except Exception as e:
    print(f"[WARNING] Gagal load model: {e}")
    model = None

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

class LoginData(BaseModel):
    username: str
    password: str

class PredictData(BaseModel):
    jumlah_penjualan: int = Field(..., ge=0, description="Jumlah penjualan tidak boleh negatif")
    harga: int = Field(..., ge=0, description="Harga barang tidak boleh negatif")
    diskon: float = Field(..., ge=0, le=100, description="Diskon harus berada di antara 0% hingga 100%")

def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Token tidak valid")
        return username
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token sudah kadaluarsa")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token tidak valid")

# --- ENDPOINTS ---

@app.post("/login", tags=["Auth"])
def login(data: LoginData):
    if data.username == "admin" and data.password == "admin123":
        exp = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=1)
        token = jwt.encode({"sub": data.username, "exp": exp}, SECRET_KEY, algorithm=ALGORITHM)
        return {"access_token": token, "token_type": "bearer"}
        
    raise HTTPException(status_code=401, detail="Username atau password salah")

@app.get("/sales", tags=["Data"])
def get_sales(current_user: str = Depends(get_current_user)):
    global cached_sales_data
    
    if cached_sales_data is None:
        if not os.path.exists(DATA_PATH):
            raise HTTPException(status_code=404, detail="Dataset tidak ditemukan")
        df = pd.read_csv(DATA_PATH)
        df = df.fillna("") # Handle NaN agar tidak memicu error saat diconvert ke JSON
        cached_sales_data = df.to_dict(orient="records")
        
    return {"data": cached_sales_data}

@app.post("/predict", tags=["Machine Learning"])
def predict(data: PredictData, current_user: str = Depends(get_current_user)):
    if not model:
        raise HTTPException(status_code=500, detail="Model gagal diload.")
    
    #format input 2d array sesuai kebutuhan scikit-learn
    features = [[data.jumlah_penjualan, data.harga, data.diskon]]
    prediction = model.predict(features)[0]
    
    return {"prediksi_status": "Laris" if prediction == 1 else "Tidak"}