import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { WineBottlePlaceholder } from "../components/UI";
import {
  fetchWines,
  addWine,
  updateWine,
  deleteWine,
  uploadWineImage,
} from "../services/wineService";
import { isAdminAuthenticated, logout } from "../services/authService";

const COUNTRIES = ["Brasil", "França", "Portugal", "Chile", "Itália", "Nova Zelândia"];
const GRAPES = ["Cabernet Sauvignon", "Chardonnay", "Touriga Nacional", "Merlot", "Pinot Noir", "Moscatel", "Sauvignon Blanc", "Lambrusco", "Pinot Gris", "Glera"];
const TYPES = ["Tinto", "Branco", "Rosé"];
const SWEETNESS = ["Seco", "Meio-Seco", "Suave"];
const CATEGORIES = ["Vinho", "Espumante", "Frisante"];

const FLAG = {
  Brasil: "🇧🇷",
  França: "🇫🇷",
  Portugal: "🇵🇹",
  Chile: "🇨🇱",
  Itália: "🇮🇹",
  "Nova Zelândia": "🇳🇿",
};

function AdminLoginModal({ onSuccess, onClose }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      // ⚠️ IMPORTANTE: Isso é um exemplo. Na produção, use autenticação real via Supabase
      // Por enquanto, vamos usar uma senha de teste
      const ADMIN_PASSWORD = "admin123"; // Mude isso no banco de dados

      if (password === ADMIN_PASSWORD) {
        // Armazenar token de autenticação
        localStorage.setItem("admin_token", "authenticated");
        onSuccess();
      } else {
        setError("Senha incorreta");
        setPassword("");
      }
    } catch (err) {
      setError("Erro ao autenticar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "#fff",
          border: "1px solid #E8E4DE",
          borderRadius: 16,
          padding: "32px 36px",
          width: 340,
          boxShadow: "0 10px 40px rgba(0,0,0,0.15)",
        }}
      >
        <p style={{ margin: "0 0 4px", fontSize: 17, fontWeight: 600, color: "#1A1714" }}>
          Área Restrita
        </p>
        <p style={{ margin: "0 0 20px", fontSize: 13, color: "#8C8580" }}>
          Acesso exclusivo para administradores
        </p>
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          style={{
            width: "100%",
            background: "#FAFAF8",
            color: "#1A1714",
            border: `1px solid ${error ? "#C05060" : "#DDD9D3"}`,
            borderRadius: 8,
            padding: "9px 12px",
            fontSize: 14,
            outline: "none",
            boxSizing: "border-box",
            marginBottom: 6,
          }}
        />
        {error && (
          <p style={{ margin: "0 0 8px", fontSize: 12, color: "#C05060" }}>
            {error}
          </p>
        )}
        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              background: "#FAFAF8",
              color: "#6B665F",
              border: "1px solid #DDD9D3",
              borderRadius: 8,
              padding: "9px",
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            Cancelar
          </button>
          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
              flex: 2,
              background: loading ? "#A09890" : "#1A1714",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "9px",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </div>
        <p style={{ margin: "16px 0 0", fontSize: 11, color: "#C8C3BC", textAlign: "center" }}>
          Dica: admin123
        </p>
      </div>
    </div>
  );
}

function AdminPanel({ wines, onWinesUpdated, onClose }) {
  const empty = {
    name: "",
    country: "Brasil",
    region: "",
    grape: "",
    type: "Tinto",
    sweetness: "Seco",
    category: "Vinho",
    year: 2025,
    price: "",
    rating: 4,
    description: "",
    image_url: null,
  };

  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [tab, setTab] = useState("list");
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);

      // Se não temos um ID ainda, gerar um temporário
      const tempId = editId || `temp-${Date.now()}`;

      // Fazer upload da imagem
      const imageUrl = await uploadWineImage(file, tempId);

      // Salvar URL no formulário
      setForm((f) => ({ ...f, image_url: imageUrl }));

      // Feedback ao usuário
      console.log("✅ Imagem enviada:", imageUrl);
      alert("✅ Imagem enviada com sucesso!");
    } catch (err) {
      console.error("❌ Erro ao fazer upload:", err);
      const errorMessage = err?.message || "Erro desconhecido";
      alert(`❌ Erro ao fazer upload: ${errorMessage}\n\nDica: Certifique-se que o storage está criado no Supabase`);
    } finally {
      setUploadingImage(false);
      // Limpar o input file
      e.target.value = "";
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.price) {
      alert("Preencha nome e preço");
      return;
    }

    try {
      setLoading(true);

      if (editId) {
        await updateWine(editId, {
          ...form,
          price: Number(form.price),
          year: Number(form.year),
        });
      } else {
        await addWine({
          ...form,
          price: Number(form.price),
          year: Number(form.year),
        });
      }

      setForm(empty);
      setEditId(null);
      setTab("list");
      onWinesUpdated();
    } catch (err) {
      console.error("❌ Erro ao salvar vinho:", err);
      const errorMessage = err?.message || JSON.stringify(err);
      alert(`❌ Erro ao salvar vinho:\n\n${errorMessage}\n\nVerifique o console (F12) para mais detalhes.`);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (w) => {
    setForm({ ...w });
    setEditId(w.id);
    setTab("form");
  };

  const handleRemove = async (id) => {
    if (!window.confirm("Remover este vinho?")) return;

    try {
      setLoading(true);
      await deleteWine(id);
      onWinesUpdated();
    } catch (err) {
      console.error("❌ Erro ao remover vinho:", err);
      const errorMessage = err?.message || JSON.stringify(err);
      alert(`❌ Erro ao remover vinho:\n\n${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: "#fff",
    color: "#1A1714",
    border: "1px solid #DDD9D3",
    borderRadius: 8,
    padding: "8px 10px",
    fontSize: 13,
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.35)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        style={{
          background: "#FAFAF8",
          border: "1px solid #E8E4DE",
          borderRadius: 16,
          width: "100%",
          maxWidth: 720,
          maxHeight: "90vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "18px 24px",
            borderBottom: "1px solid #E8E4DE",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "#fff",
          }}
        >
          <div>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#1A1714" }}>
              Painel de Administração
            </p>
            <p style={{ margin: 0, fontSize: 12, color: "#A09890" }}>
              {wines.length} vinhos cadastrados
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => {
                setForm(empty);
                setEditId(null);
                setTab("form");
              }}
              style={{
                background: "#1A1714",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "7px 14px",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              + Novo vinho
            </button>
            <button
              onClick={onClose}
              style={{
                background: "transparent",
                color: "#8C8580",
                border: "1px solid #DDD9D3",
                borderRadius: 8,
                padding: "7px 12px",
                cursor: "pointer",
                fontSize: 16,
                lineHeight: 1,
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid #E8E4DE",
            background: "#fff",
            padding: "0 24px",
          }}
        >
          {[
            ["list", "Lista"],
            ["form", editId ? "Editar" : "Cadastrar"],
          ].map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                background: "none",
                border: "none",
                borderBottom:
                  tab === t ? "2px solid #1A1714" : "2px solid transparent",
                color: tab === t ? "#1A1714" : "#8C8580",
                padding: "10px 16px",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: tab === t ? 500 : 400,
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ overflowY: "auto", flex: 1, padding: "16px 24px 24px" }}>
          {tab === "list" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {wines.map((w) => (
                <div
                  key={w.id}
                  style={{
                    background: "#fff",
                    border: "1px solid #E8E4DE",
                    borderRadius: 10,
                    padding: "11px 14px",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      background: "#F0EDE8",
                      flexShrink: 0,
                      overflow: "hidden",
                    }}
                  >
                    {w.image_url ? (
                      <img
                        src={w.image_url}
                        alt={w.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <WineBottlePlaceholder id={w.id} type={w.type} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 13,
                        fontWeight: 500,
                        color: "#1A1714",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {w.name}
                    </p>
                    <p style={{ margin: 0, fontSize: 11.5, color: "#A09890" }}>
                      {FLAG[w.country]} {w.country} · {w.type} · {w.category} · R${" "}
                      {w.price}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button
                      onClick={() => handleEdit(w)}
                      style={{
                        background: "#F0EDE8",
                        color: "#555248",
                        border: "none",
                        borderRadius: 6,
                        padding: "5px 12px",
                        cursor: "pointer",
                        fontSize: 12,
                      }}
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleRemove(w.id)}
                      style={{
                        background: "#F5EAED",
                        color: "#7A3044",
                        border: "none",
                        borderRadius: 6,
                        padding: "5px 12px",
                        cursor: "pointer",
                        fontSize: 12,
                      }}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "form" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[
                ["Nome", "name", "text"],
                ["Região", "region", "text"],
                ["Preço (R$)", "price", "number"],
                ["Ano", "year", "number"],
              ].map(([label, key, type]) => (
                <div key={key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label
                    style={{
                      fontSize: 11,
                      color: "#A09890",
                      fontWeight: 500,
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                    }}
                  >
                    {label}
                  </label>
                  <input
                    type={type}
                    value={form[key]}
                    onChange={(e) => set(key, e.target.value)}
                    style={inputStyle}
                  />
                </div>
              ))}
              {[
                ["País", "country", COUNTRIES],
                ["Uva", "grape", GRAPES],
                ["Tipo", "type", TYPES],
                ["Doçura", "sweetness", SWEETNESS],
                ["Categoria", "category", CATEGORIES],
                ["Avaliação", "rating", [1, 2, 3, 4, 5]],
              ].map(([label, key, opts]) => (
                <div key={key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label
                    style={{
                      fontSize: 11,
                      color: "#A09890",
                      fontWeight: 500,
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                    }}
                  >
                    {label}
                  </label>
                  <select
                    value={form[key]}
                    onChange={(e) => set(key, e.target.value)}
                    style={inputStyle}
                  >
                    {opts.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
              <div style={{ gridColumn: "1/-1", display: "flex", flexDirection: "column", gap: 4 }}>
                <label
                  style={{
                    fontSize: 11,
                    color: "#A09890",
                    fontWeight: 500,
                    textTransform: "uppercase",
                    letterSpacing: 0.6,
                  }}
                >
                  Descrição
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  rows={3}
                  style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit" }}
                />
              </div>
              <div style={{ gridColumn: "1/-1", display: "flex", flexDirection: "column", gap: 4 }}>
                <label
                  style={{
                    fontSize: 11,
                    color: "#A09890",
                    fontWeight: 500,
                    textTransform: "uppercase",
                    letterSpacing: 0.6,
                  }}
                >
                  Imagem (opcional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  style={{
                    ...inputStyle,
                    cursor: uploadingImage ? "not-allowed" : "pointer",
                  }}
                />
                {uploadingImage && (
                  <p style={{ margin: "4px 0 0", fontSize: 12, color: "#A09890" }}>
                    Enviando imagem...
                  </p>
                )}
              </div>
              <div style={{ gridColumn: "1/-1", display: "flex", gap: 8 }}>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  style={{
                    background: loading ? "#A09890" : "#1A1714",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    padding: "9px 22px",
                    cursor: loading ? "not-allowed" : "pointer",
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  {loading
                    ? "Salvando..."
                    : editId
                      ? "Salvar alterações"
                      : "Cadastrar vinho"}
                </button>
                <button
                  onClick={() => {
                    setForm(empty);
                    setEditId(null);
                    setTab("list");
                  }}
                  style={{
                    background: "transparent",
                    color: "#8C8580",
                    border: "1px solid #DDD9D3",
                    borderRadius: 8,
                    padding: "9px 18px",
                    cursor: "pointer",
                    fontSize: 13,
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [wines, setWines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar se está autenticado
    const authenticated = localStorage.getItem("admin_token") === "authenticated";
    if (!authenticated) {
      setIsAuthenticated(false);
      setShowPanel(false);
    } else {
      setIsAuthenticated(true);
      setShowPanel(true);
    }
  }, []);

  const loadWines = async () => {
    try {
      setLoading(true);
      const data = await fetchWines();
      setWines(data);
    } catch (err) {
      console.error("Erro ao carregar vinhos:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadWines();
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("admin_token");
    setIsAuthenticated(false);
    setShowPanel(false);
    navigate("/");
  };

  if (!isAuthenticated) {
    return (
      <AdminLoginModal
        onSuccess={() => {
          setIsAuthenticated(true);
          setShowPanel(true);
        }}
        onClose={() => navigate("/")}
      />
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F7F5F2",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        color: "#1A1714",
      }}
    >
      {/* Header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #E8E4DE", padding: "0 32px" }}>
        <div
          style={{
            maxWidth: 1080,
            margin: "0 auto",
            height: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 20 }}>🍷</span>
            <span style={{ fontSize: 16, fontWeight: 600, color: "#1A1714" }}>
              Admin - Catálogo Up Wine
            </span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => navigate("/")}
              style={{
                background: "transparent",
                color: "#8C8580",
                border: "1px solid #DDD9D3",
                borderRadius: 8,
                padding: "6px 14px",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              Catálogo
            </button>
            <button
              onClick={handleLogout}
              style={{
                background: "transparent",
                color: "#C05060",
                border: "1px solid #DDD9D3",
                borderRadius: 8,
                padding: "6px 14px",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "28px 32px" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#A09890" }}>
            <p style={{ fontSize: 36, margin: 0 }}>⏳</p>
            <p style={{ fontSize: 14, margin: "10px 0 0" }}>Carregando painél...</p>
          </div>
        ) : (
          showPanel && (
            <AdminPanel
              wines={wines}
              onWinesUpdated={loadWines}
              onClose={() => navigate("/")}
            />
          )
        )}
      </div>
    </div>
  );
}
