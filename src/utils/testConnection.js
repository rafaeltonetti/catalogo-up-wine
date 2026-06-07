/**
 * 🔍 Script de Teste de Conexão Supabase
 * 
 * Execute no console do navegador (F12 > Console) para testar a conexão:
 * 
 * 1. Abra o DevTools (F12)
 * 2. Vá para a aba "Console"
 * 3. Copie e cole o código abaixo
 * 4. Pressione Enter
 */

// Teste 1: Verificar se as variáveis de ambiente estão carregadas
console.log("🔍 TESTE 1: Variáveis de Ambiente");
console.log("VITE_SUPABASE_URL:", import.meta.env.VITE_SUPABASE_URL);
console.log("VITE_SUPABASE_ANON_KEY:", import.meta.env.VITE_SUPABASE_ANON_KEY ? "✅ Definida" : "❌ Não definida");

// Teste 2: Verificar se o cliente Supabase foi criado
console.log("\n🔍 TESTE 2: Cliente Supabase");
import("./config/supabaseClient.js").then(({ supabase }) => {
  console.log("Supabase client:", supabase ? "✅ Criado" : "❌ Erro");
  
  // Teste 3: Tentar conectar ao banco
  console.log("\n🔍 TESTE 3: Conexão ao Banco");
  supabase
    .from("wines")
    .select("count(*)", { count: "exact" })
    .then(({ count, error }) => {
      if (error) {
        console.error("❌ Erro ao conectar:", error);
        console.log("Detalhes:", error.message);
      } else {
        console.log("✅ Conectado! Total de vinhos:", count);
      }
    });

  // Teste 4: Buscar um vinho
  console.log("\n🔍 TESTE 4: Buscar Vinhos");
  supabase
    .from("wines")
    .select("*")
    .limit(1)
    .then(({ data, error }) => {
      if (error) {
        console.error("❌ Erro:", error);
      } else {
        console.log("✅ Dados recebidos:", data);
        console.log("Exemplo de vinho:", data?.[0] || "Nenhum vinho cadastrado ainda");
      }
    });
});

console.log("\n💡 Se vir ✅ em todos os testes, sua conexão está OK!");
console.log("💡 Se vir ❌, verifique:");
console.log("   1. As credenciais em .env.local estão corretas?");
console.log("   2. As tabelas foram criadas no Supabase?");
console.log("   3. O projeto está rodando (npm run dev)?");
