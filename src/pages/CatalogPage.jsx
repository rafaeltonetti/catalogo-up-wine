import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { WineCard, Select } from "../components/UI";
import { fetchWines } from "../services/wineService";

const COUNTRIES = ["Todos", "Brasil", "França", "Portugal", "Chile", "Itália", "Nova Zelândia"];
const GRAPES = ["Todas", "Cabernet Sauvignon", "Chardonnay", "Touriga Nacional", "Merlot", "Pinot Noir", "Moscatel", "Sauvignon Blanc", "Lambrusco", "Pinot Gris", "Glera"];
const TYPES = ["Todos", "Tinto", "Branco", "Rosé"];
const SWEETNESS = ["Todos", "Seco", "Meio-Seco", "Suave"];
const CATEGORIES = ["Todos", "Vinho", "Espumante", "Frisante"];

export default function CatalogPage() {
  const navigate = useNavigate();
  const [wines, setWines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("Todos");
  const [grape, setGrape] = useState("Todas");
  const [activeType, setActiveType] = useState("Todos");
  const [activeSweetness, setActiveSweetness] = useState("Todos");
  const [activeCategory, setActiveCategory] = useState("Todos");

  // Carregar vinhos do Supabase
  useEffect(() => {
    async function loadWines() {
      try {
        setLoading(true);
        const data = await fetchWines();
        setWines(data);
      } catch (err) {
        console.error("Erro ao carregar vinhos:", err);
        setError("Erro ao carregar vinhos. Tente mais tarde.");
      } finally {
        setLoading(false);
      }
    }

    loadWines();
  }, []);

  const filtered = useMemo(() => {
    return wines.filter((w) => {
      if (
        search &&
        !w.name.toLowerCase().includes(search.toLowerCase()) &&
        !w.grape.toLowerCase().includes(search.toLowerCase()) &&
        !w.region.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      if (country !== "Todos" && w.country !== country) return false;
      if (grape !== "Todas" && w.grape !== grape) return false;
      if (activeType !== "Todos" && w.type !== activeType) return false;
      if (activeSweetness !== "Todos" && w.sweetness !== activeSweetness)
        return false;
      if (activeCategory !== "Todos" && w.category !== activeCategory)
        return false;
      return true;
    });
  }, [wines, search, country, grape, activeType, activeSweetness, activeCategory]);

  const clearFilters = () => {
    setSearch("");
    setCountry("Todos");
    setGrape("Todas");
    setActiveType("Todos");
    setActiveSweetness("Todos");
    setActiveCategory("Todos");
  };

  const hasFilters =
    search ||
    country !== "Todos" ||
    grape !== "Todas" ||
    activeType !== "Todos" ||
    activeSweetness !== "Todos" ||
    activeCategory !== "Todos";

  return (
    <div style={{
      minHeight: "100vh",
      background: "#F7F5F2",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      color: "#1A1714",
    }}>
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
              Catálogo Up Wine
            </span>
          </div>
          <button
            onClick={() => navigate("/admin")}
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
            Admin
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "28px 32px 48px" }}>
        {/* Search */}
        <div style={{ marginBottom: 16, position: "relative" }}>
          <span
            style={{
              position: "absolute",
              left: 13,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#A09890",
              fontSize: 15,
            }}
          >
            🔍
          </span>
          <input
            type="text"
            placeholder="Buscar por nome, uva ou região..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              background: "#fff",
              color: "#1A1714",
              border: "1px solid #DDD9D3",
              borderRadius: 10,
              padding: "11px 14px 11px 38px",
              fontSize: 14,
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        </div>

        {/* Dropdowns - All filters */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 12,
            marginBottom: 24,
          }}
        >
          <Select
            label="Tipo"
            value={activeType}
            onChange={setActiveType}
            options={TYPES}
          />
          <Select
            label="Categoria"
            value={activeCategory}
            onChange={setActiveCategory}
            options={CATEGORIES}
          />
          <Select
            label="Doçura"
            value={activeSweetness}
            onChange={setActiveSweetness}
            options={SWEETNESS}
          />
          <Select
            label="País"
            value={country}
            onChange={setCountry}
            options={COUNTRIES}
          />
          <Select
            label="Uva"
            value={grape}
            onChange={setGrape}
            options={GRAPES}
          />
        </div>

        {/* Clear filters and count */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          {hasFilters && (
            <button
              onClick={clearFilters}
              style={{
                background: "transparent",
                color: "#8C8580",
                border: "none",
                padding: "7px 0",
                cursor: "pointer",
                fontSize: 12,
                textDecoration: "underline",
              }}
            >
              Limpar filtros
            </button>
          )}
          <p
            style={{
              margin: 0,
              fontSize: 13,
              color: "#A09890",
              marginLeft: "auto",
            }}
          >
            {filtered.length} {filtered.length === 1 ? "vinho" : "vinhos"}
          </p>
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#A09890" }}>
            <p style={{ fontSize: 36, margin: 0 }}>⏳</p>
            <p style={{ fontSize: 14, margin: "10px 0 0" }}>Carregando vinhos...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#C05060" }}>
            <p style={{ fontSize: 36, margin: 0 }}>❌</p>
            <p style={{ fontSize: 14, margin: "10px 0 0" }}>{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#A09890" }}>
            <p style={{ fontSize: 36, margin: 0 }}>🍷</p>
            <p style={{ fontSize: 14, margin: "10px 0 0" }}>Nenhum vinho encontrado.</p>
          </div>
        ) : (
          <div
            className="wine-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: 16,
            }}
          >
            {filtered.map((w) => (
              <WineCard key={w.id} wine={w} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .wine-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
      `}</style>
    </div>
  );
}
