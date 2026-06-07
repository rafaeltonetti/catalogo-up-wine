import { createClient } from "@supabase/supabase-js";

// ⚠️ IMPORTANTE: Substitua com suas credenciais do Supabase
// Obtenha essas chaves em: https://app.supabase.com/project/YOUR_PROJECT/settings/api
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn(
    "⚠️ Variáveis de ambiente Supabase não configuradas. " +
    "Crie um arquivo .env.local com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY"
  );
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
