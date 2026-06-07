import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";

export function ConnectionStatus() {
  const [status, setStatus] = useState("checking");
  const [message, setMessage] = useState("Verificando conexão...");

  useEffect(() => {
    async function checkConnection() {
      try {
        // Tentar buscar 1 linha da tabela wines
        const { data, error } = await supabase
          .from("wines")
          .select("id")
          .limit(1);

        if (error) {
          console.error("❌ Erro de conexão:", error);
          setStatus("error");
          setMessage(`Erro: ${error.message}`);
        } else {
          console.log("✅ Conexão OK! Dados:", data);
          setStatus("connected");
          setMessage("Conectado ao banco de dados");
        }
      } catch (err) {
        console.error("❌ Erro:", err);
        setStatus("error");
        setMessage("Erro ao conectar");
      }
    }

    checkConnection();
  }, []);

  const colors = {
    checking: { bg: "#F5F0E8", text: "#7A5A28", icon: "⏳" },
    connected: { bg: "#EAF3EC", text: "#2E6640", icon: "✅" },
    error: { bg: "#F5EAED", text: "#7A3044", icon: "❌" },
  };

  const style = colors[status];

  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        right: 20,
        background: style.bg,
        color: style.text,
        padding: "12px 16px",
        borderRadius: 8,
        fontSize: 12,
        fontWeight: 500,
        display: "flex",
        alignItems: "center",
        gap: 8,
        border: `1px solid ${style.text}`,
        zIndex: 999,
      }}
    >
      <span style={{ fontSize: 14 }}>{style.icon}</span>
      <span>{message}</span>
    </div>
  );
}
