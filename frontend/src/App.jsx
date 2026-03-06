import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const [salesData, setSalesData] = useState([]);
  const [predictForm, setPredictForm] = useState({ jumlah_penjualan: "", harga: "", diskon: "" });
  const [hasilPrediksi, setHasilPrediksi] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_URL}/login`, { username, password });
      const accessToken = response.data.access_token;
      setToken(accessToken);
      localStorage.setItem("token", accessToken);
      alert("Login Berhasil!");
    } catch (error) {
      alert("Login Gagal: username atau password salah! (Pakai admin / admin123) masih static");
    }
  };

  const handleLogout = () => {
    setToken("");
    localStorage.removeItem("token");
  };

  const fetchSalesData = async () => {
    try {
      const response = await axios.get(`${API_URL}/sales`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSalesData(response.data.data);
    } catch (error) {
      console.error("Gagal mengambil data", error);
    }
  };

  useEffect(() => {
    if (token) fetchSalesData();
  }, [token]);

  const handlePredict = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_URL}/predict`, {
        jumlah_penjualan: parseInt(predictForm.jumlah_penjualan),
        harga: parseInt(predictForm.harga),
        diskon: parseFloat(predictForm.diskon)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHasilPrediksi(response.data.prediksi_status);
    } catch (error) {
      alert("Gagal melakukan prediksi");
    }
  };

  if (!token) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", width: "100vw", fontFamily: "sans-serif", background: "#1a1a1a" }}>
        <div style={{ padding: "40px", background: "#2a2a2a", borderRadius: "10px", boxShadow: "0 4px 10px rgba(0,0,0,0.5)", color: "#fff", width: "300px" }}>
          <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Login Sistem</h2>
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
            <input 
              type="text" placeholder="Username (admin)" required
              value={username} onChange={(e) => setUsername(e.target.value)} 
              style={{ padding: "10px", borderRadius: "5px", border: "1px solid #555", background: "#444", color: "#fff" }}
            />
            <input 
              type="password" placeholder="Password static(admin123)" required
              value={password} onChange={(e) => setPassword(e.target.value)} 
              style={{ padding: "10px", borderRadius: "5px", border: "1px solid #555", background: "#444", color: "#fff" }}
            />
            <button type="submit" style={{ padding: "10px", background: "#3b82f6", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", width: "100vw", background: "#1a1a1a" }}>
      <div style={{ width: "100%", maxWidth: "1200px", padding: "30px", fontFamily: "sans-serif", color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #444", paddingBottom: "15px" }}>
          <h2 style={{ margin: 0 }}>Dashboard Mini AI Sales</h2>
          <button onClick={handleLogout} style={{ padding: "8px 16px", background: "#ef4444", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
            Logout
          </button>
        </div>

        <div style={{ display: "flex", gap: "30px", marginTop: "25px" }}>
          <div style={{ flex: 1, background: "#2a2a2a", padding: "25px", borderRadius: "10px", border: "1px solid #444", height: "fit-content" }}>
            <h3 style={{ marginTop: 0, borderBottom: "1px solid #444", paddingBottom: "10px" }}>Prediksi Status Produk</h3>
            <form onSubmit={handlePredict} style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "15px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                <label style={{ fontSize: "14px", color: "#ccc" }}>Jumlah Penjualan:</label>
                <input type="number" required
                  value={predictForm.jumlah_penjualan} 
                  onChange={(e) => setPredictForm({...predictForm, jumlah_penjualan: e.target.value})} 
                  style={{ padding: "10px", borderRadius: "5px", border: "1px solid #555", background: "#1e1e1e", color: "#fff" }}
                />
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                <label style={{ fontSize: "14px", color: "#ccc" }}>Harga Satuan:</label>
                <input type="number" required
                  value={predictForm.harga} 
                  onChange={(e) => setPredictForm({...predictForm, harga: e.target.value})} 
                  style={{ padding: "10px", borderRadius: "5px", border: "1px solid #555", background: "#1e1e1e", color: "#fff" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                <label style={{ fontSize: "14px", color: "#ccc" }}>Diskon (%):</label>
                <input type="number" step="0.1" required
                  value={predictForm.diskon} 
                  onChange={(e) => setPredictForm({...predictForm, diskon: e.target.value})} 
                  style={{ padding: "10px", borderRadius: "5px", border: "1px solid #555", background: "#1e1e1e", color: "#fff" }}
                />
              </div>

              <button type="submit" style={{ padding: "12px", background: "#22c55e", color: "white", border: "none", borderRadius: "5px", marginTop: "10px", cursor: "pointer", fontWeight: "bold" }}>
                Prediksi Sekarang
              </button>
            </form>

            {hasilPrediksi && (
              <div style={{ marginTop: "20px", padding: "15px", background: hasilPrediksi === "Laris" ? "#064e3b" : "#7f1d1d", border: "1px solid", borderColor: hasilPrediksi === "Laris" ? "#047857" : "#b91c1c", borderRadius: "8px", textAlign: "center" }}>
                <p style={{ margin: 0, fontSize: "14px", color: "#ccc" }}>Hasil Prediksi ML:</p>
                <h3 style={{ margin: "5px 0 0 0", color: "#fff" }}>Status: {hasilPrediksi}</h3>
              </div>
            )}
          </div>

          <div style={{ flex: 2, background: "#2a2a2a", borderRadius: "10px", border: "1px solid #444", padding: "20px" }}>
            <h3 style={{ marginTop: 0, marginBottom: "15px" }}>Data Penjualan (CSV)</h3>
            <div style={{ maxHeight: "450px", overflowY: "auto", borderRadius: "8px", border: "1px solid #444" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "14px" }}>
                <thead style={{ background: "#1e1e1e", position: "sticky", top: 0, zIndex: 1 }}>
                  <tr>
                    <th style={{ padding: "12px", borderBottom: "2px solid #444", color: "#aaa" }}>ID</th>
                    <th style={{ padding: "12px", borderBottom: "2px solid #444", color: "#aaa" }}>Nama Produk</th>
                    <th style={{ padding: "12px", borderBottom: "2px solid #444", color: "#aaa" }}>Terjual</th>
                    <th style={{ padding: "12px", borderBottom: "2px solid #444", color: "#aaa" }}>Harga</th>
                    <th style={{ padding: "12px", borderBottom: "2px solid #444", color: "#aaa" }}>Diskon</th>
                    <th style={{ padding: "12px", borderBottom: "2px solid #444", color: "#aaa" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {salesData.map((item, index) => (
                    <tr key={index} style={{ borderBottom: "1px solid #444", background: index % 2 === 0 ? "#2a2a2a" : "#2f2f2f" }}>
                      <td style={{ padding: "12px" }}>{item.product_id}</td>
                      <td style={{ padding: "12px" }}>{item.product_name}</td>
                      <td style={{ padding: "12px" }}>{item.jumlah_penjualan}</td>
                      <td style={{ padding: "12px" }}>{item.harga}</td>
                      <td style={{ padding: "12px" }}>{item.diskon}%</td>
                      <td style={{ padding: "12px" }}>
                        <span style={{ 
                          color: item.status === "Laris" ? "#4ade80" : "#f87171", 
                          background: item.status === "Laris" ? "rgba(74, 222, 128, 0.1)" : "rgba(248, 113, 113, 0.1)",
                          padding: "4px 8px", borderRadius: "4px", fontWeight: "bold" 
                        }}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;