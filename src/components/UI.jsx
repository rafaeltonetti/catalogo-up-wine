export function WineBottlePlaceholder({ id, type }) {
  const hue = type === "Tinto" ? 340 : type === "Rosé" ? 355 : 45;
  const sat = type === "Tinto" ? "12%" : type === "Rosé" ? "10%" : "8%";
  const bg = `hsl(${hue},${sat},88%)`;
  const accent = `hsl(${hue},${sat},78%)`;
  
  return (
    <svg viewBox="0 0 80 130" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
      <rect width="80" height="130" fill={bg} />
      <rect x="24" y="55" width="32" height="58" rx="6" fill={accent} />
      <rect x="31" y="28" width="18" height="30" rx="3" fill={accent} />
      <rect x="29" y="22" width="22" height="10" rx="3" fill={`hsl(${hue},${sat},68%)`} />
      <rect x="27" y="65" width="26" height="34" rx="3" fill={`hsl(${hue},${sat},93%)`} />
      <rect x="30" y="70" width="20" height="2" rx="1" fill={`hsl(${hue},${sat},72%)`} />
      <rect x="32" y="75" width="16" height="1.5" rx="1" fill={`hsl(${hue},${sat},78%)`} />
      <rect x="33" y="79" width="14" height="1.5" rx="1" fill={`hsl(${hue},${sat},78%)`} />
    </svg>
  );
}

export function Stars({ rating, size = 13 }) {
  return (
    <span style={{ color: "#C99940", fontSize: size, letterSpacing: 1 }}>
      {"★".repeat(rating)}
      <span style={{ color: "#D8D0C4" }}>{"★".repeat(5 - rating)}</span>
    </span>
  );
}

export function Chip({ label, color }) {
  const colors = {
    red: { bg: "#F5EAED", text: "#7A3044" },
    amber: { bg: "#F5F0E8", text: "#7A5A28" },
    pink: { bg: "#F5ECF0", text: "#7A3858" },
    blue: { bg: "#EAF0F8", text: "#2E5888" },
    green: { bg: "#EAF3EC", text: "#2E6640" },
    gray: { bg: "#EEECE8", text: "#555248" },
  };
  const c = colors[color] || colors.gray;
  return (
    <span style={{
      background: c.bg,
      color: c.text,
      fontSize: 11,
      fontWeight: 500,
      padding: "2px 8px",
      borderRadius: 99,
      whiteSpace: "nowrap",
    }}>{label}</span>
  );
}

export function FilterPill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? "#1A1714" : "#fff",
        color: active ? "#fff" : "#6B665F",
        border: "1px solid",
        borderColor: active ? "#1A1714" : "#DDD9D3",
        borderRadius: 99,
        padding: "5px 14px",
        fontSize: 13,
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontWeight: active ? 500 : 400,
        transition: "all 0.12s",
      }}
    >
      {label}
    </button>
  );
}

export function Select({ label, value, onChange, options }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 120 }}>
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
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          background: "#fff",
          color: "#1A1714",
          border: "1px solid #DDD9D3",
          borderRadius: 8,
          padding: "7px 10px",
          fontSize: 13,
          outline: "none",
          cursor: "pointer",
        }}
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

const FLAG = {
  Brasil: "🇧🇷",
  França: "🇫🇷",
  Portugal: "🇵🇹",
  Chile: "🇨🇱",
  Itália: "🇮🇹",
  "Nova Zelândia": "🇳🇿",
};

const TYPE_DOT = { Tinto: "#8B3A52", Branco: "#A89060", Rosé: "#C97B8A" };
const TYPE_CHIP = { Tinto: "red", Branco: "amber", Rosé: "pink" };
const CAT_CHIP = { Espumante: "blue", Frisante: "green", Vinho: "gray" };

export function WineCard({ wine }) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #E8E4DE",
        borderRadius: 12,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        transition: "box-shadow 0.15s",
        cursor: "default",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.08)")
      }
      onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "")}
    >
      {/* Image area */}
      <div style={{ height: 160, background: "#F0EDE8", position: "relative", flexShrink: 0 }}>
        {wine.image_url ? (
          <img
            src={wine.image_url}
            alt={wine.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <WineBottlePlaceholder id={wine.id} type={wine.type} />
        )}
        {/* type dot badge */}
        <span
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: TYPE_DOT[wine.type],
            boxShadow: "0 0 0 2px #fff",
          }}
          title={wine.type}
        />
      </div>

      {/* Content */}
      <div
        style={{
          padding: "14px 16px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          flex: 1,
        }}
      >
        <div>
          <p
            style={{
              margin: 0,
              fontSize: 15,
              fontWeight: 600,
              color: "#1A1714",
              lineHeight: 1.3,
            }}
          >
            {wine.name}
          </p>
          <p
            style={{
              margin: "3px 0 0",
              fontSize: 12,
              color: "#8C8580",
            }}
          >
            {FLAG[wine.country]} {wine.country} · {wine.region} · {wine.year}
          </p>
        </div>

        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
          <Chip label={wine.category} color={CAT_CHIP[wine.category]} />
          <Chip label={wine.type} color={TYPE_CHIP[wine.type]} />
          <Chip label={wine.sweetness} color="gray" />
        </div>

        <p
          style={{
            margin: 0,
            fontSize: 12.5,
            color: "#6B665F",
            lineHeight: 1.6,
            flex: 1,
          }}
        >
          {wine.description}
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 2,
          }}
        >
          <Stars rating={wine.rating} />
          <p
            style={{
              margin: 0,
              fontSize: 15,
              fontWeight: 600,
              color: "#1A1714",
            }}
          >
            R$ {wine.price}
          </p>
        </div>

        <p style={{ margin: 0, fontSize: 11.5, color: "#A09890" }}>
          🍇 {wine.grape}
        </p>
      </div>
    </div>
  );
}
