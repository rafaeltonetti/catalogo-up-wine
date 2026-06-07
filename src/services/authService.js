import { supabase } from "../config/supabaseClient";

// Autenticar admin com senha
export async function verifyAdminPassword(password) {
  const { data, error } = await supabase
    .from("admin_credentials")
    .select("id")
    .eq("password_hash", hashPassword(password))
    .single();

  if (error || !data) {
    return false;
  }

  // Armazenar token de sessão no localStorage
  const token = generateToken();
  localStorage.setItem("admin_token", token);
  localStorage.setItem("admin_token_time", Date.now().toString());

  return true;
}

// Verificar se admin está autenticado
export function isAdminAuthenticated() {
  const token = localStorage.getItem("admin_token");
  const tokenTime = localStorage.getItem("admin_token_time");

  if (!token) return false;

  // Token expira em 24 horas
  const EXPIRATION_TIME = 24 * 60 * 60 * 1000;
  const elapsed = Date.now() - parseInt(tokenTime);

  if (elapsed > EXPIRATION_TIME) {
    logout();
    return false;
  }

  return true;
}

// Logout
export function logout() {
  localStorage.removeItem("admin_token");
  localStorage.removeItem("admin_token_time");
}

// Funções auxiliares
function hashPassword(password) {
  // ⚠️ IMPORTANTE: Isso é um exemplo simples. Na produção, use bcrypt no backend
  // Esta é apenas uma função de hashing básica para demonstração
  return password;
}

function generateToken() {
  return btoa(Date.now() + Math.random().toString()).substring(0, 32);
}

// Atualizar senha do admin
export async function updateAdminPassword(oldPassword, newPassword) {
  // Primeiro, verificar se a senha antiga está correta
  const isCorrect = await verifyAdminPassword(oldPassword);

  if (!isCorrect) {
    throw new Error("Senha atual incorreta");
  }

  // Atualizar para a nova senha
  const { error } = await supabase
    .from("admin_credentials")
    .update({ password_hash: hashPassword(newPassword) })
    .gt("id", 0);

  if (error) {
    throw error;
  }

  return true;
}
