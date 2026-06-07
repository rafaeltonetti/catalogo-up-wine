import { useState, useEffect } from "react";
import { supabase } from "../config/supabaseClient";

export default function DebugPage() {
  const [tests, setTests] = useState({
    env: null,
    supabaseClient: null,
    wines: null,
    admin: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function runTests() {
      const results = {};

      // Teste 1: Variáveis de ambiente
      results.env = {
        url: import.meta.env.VITE_SUPABASE_URL ? "✅" : "❌",
        key: import.meta.env.VITE_SUPABASE_ANON_KEY ? "✅" : "❌",
      };

      // Teste 2: Cliente Supabase
      results.supabaseClient = supabase ? "✅ Criado" : "❌ Erro";

      // Teste 3: Conectar à tabela wines
      try {
        const { count, error } = await supabase
          .from("wines")
          .select("*", { count: "exact" });

        if (error) {
          results.wines = `❌ ${error.message}`;
        } else {
          results.wines = `✅ ${count} vinhos encontrados`;
        }
      } catch (err) {
        results.wines = `❌ ${err.message}`;
      }

      // Teste 4: Conectar à tabela admin_credentials
      try {
        const { count, error } = await supabase
          .from("admin_credentials")
          .select("*", { count: "exact" });

        if (error) {
          results.admin = `❌ ${error.message}`;
        } else {
          results.admin = `✅ ${count} credentials found`;
        }
      } catch (err) {
        results.admin = `❌ ${err.message}`;
      }

      setTests(results);
      setLoading(false);
    }

    runTests();
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F7F5F2",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        color: "#1A1714",
        padding: "40px",
      }}
    >
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        <h1 style={{ fontSize: 28, margin: "0 0 30px" }}>🔍 Diagnóstico de Conexão</h1>

        {loading ? (
          <p style={{ fontSize: 16, color: "#8C8580" }}>Testando conexão...</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Teste 1: Env */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #E8E4DE",
                borderRadius: 12,
                padding: 20,
              }}
            >
              <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>
                1. Variáveis de Ambiente
              </h2>
              <p>
                VITE_SUPABASE_URL: <strong>{tests.env?.url}</strong>
              </p>
              <p>
                VITE_SUPABASE_ANON_KEY: <strong>{tests.env?.key}</strong>
              </p>
              <p style={{ fontSize: 12, color: "#8C8580" }}>
                Verifique em: <code>.env.local</code>
              </p>
            </div>

            {/* Teste 2: Cliente */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #E8E4DE",
                borderRadius: 12,
                padding: 20,
              }}
            >
              <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>
                2. Cliente Supabase
              </h2>
              <p>
                Status: <strong>{tests.supabaseClient}</strong>
              </p>
              <p style={{ fontSize: 12, color: "#8C8580" }}>
                Arquivo: <code>src/config/supabaseClient.js</code>
              </p>
            </div>

            {/* Teste 3: Tabela Wines */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #E8E4DE",
                borderRadius: 12,
                padding: 20,
              }}
            >
              <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>
                3. Tabela "wines"
              </h2>
              <p>
                Status: <strong>{tests.wines}</strong>
              </p>
              <p style={{ fontSize: 12, color: "#8C8580" }}>
                Se mostrar ❌, execute o SQL em SETUP.md para criar a tabela
              </p>
            </div>

            {/* Teste 4: Tabela Admin */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #E8E4DE",
                borderRadius: 12,
                padding: 20,
              }}
            >
              <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>
                4. Tabela "admin_credentials"
              </h2>
              <p>
                Status: <strong>{tests.admin}</strong>
              </p>
              <p style={{ fontSize: 12, color: "#8C8580" }}>
                Se mostrar ❌, execute o SQL em SETUP.md para criar a tabela
              </p>
            </div>

            {/* Resumo */}
            <div
              style={{
                background: "#FAFAF8",
                border: "1px solid #DDD9D3",
                borderRadius: 12,
                padding: 20,
                marginTop: 20,
              }}
            >
              <h3 style={{ margin: "0 0 12px" }}>📋 Checklist</h3>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14 }}>
                <li>
                  {tests.env?.url === "✅" && tests.env?.key === "✅"
                    ? "✅"
                    : "❌"}{" "}
                  Variáveis de ambiente configuradas
                </li>
                <li>
                  {tests.supabaseClient === "✅ Criado" ? "✅" : "❌"} Cliente
                  Supabase criado
                </li>
                <li>
                  {tests.wines?.includes("✅") ? "✅" : "❌"} Tabela "wines"
                  acessível
                </li>
                <li>
                  {tests.admin?.includes("✅") ? "✅" : "❌"} Tabela
                  "admin_credentials" acessível
                </li>
              </ul>
            </div>

            {/* Próximos passos */}
            <div
              style={{
                background: "#EAF0F8",
                border: "1px solid #2E5888",
                borderRadius: 12,
                padding: 20,
              }}
            >
              <h3 style={{ margin: "0 0 12px", color: "#2E5888" }}>
                🚀 Se todos os testes falharam:
              </h3>
              <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14 }}>
                <li>Abra [SETUP.md](./SETUP.md)</li>
                <li>Execute as queries SQL no Supabase</li>
                <li>Adicione as credenciais em `.env.local`</li>
                <li>Reinicie o servidor (Ctrl+C e npm run dev)</li>
                <li>Recarregue esta página (F5)</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
