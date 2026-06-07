# 🔧 Guia de Erros Comuns

## Erro ao Salvar Vinho

### ❌ "relation 'wines' does not exist"
**Causa**: A tabela `wines` não foi criada no Supabase

**Solução**:
1. Abra https://app.supabase.com
2. Vá para **SQL Editor**
3. Execute o SQL de criação de tabelas (veja em SETUP.md)
4. Tente salvar novamente

---

### ❌ "new row violates row-level security (RLS) policy"
**Causa**: As políticas de segurança do Supabase estão bloqueando inserts

**Solução**:
1. Vá para **Authentication > Policies** no Supabase
2. Desative RLS temporariamente para a tabela `wines`
3. Ou configure as políticas corretamente (veja documentação Supabase)

---

### ❌ "column 'year' of type integer but expression is of type text"
**Causa**: Você está enviando `year` como texto em vez de número

**Solução**:
- Isso é um erro interno, abra issue no repositório

---

### ❌ "Unauthorized"
**Causa**: Suas credenciais Supabase estão incorretas ou expiradas

**Solução**:
1. Vá para **Settings > API** em https://app.supabase.com
2. Copie novamente **VITE_SUPABASE_ANON_KEY**
3. Atualize `.env.local`
4. Reinicie o servidor: `Ctrl+C` e `npm run dev`

---

### ❌ "relation 'admin_credentials' does not exist"
**Causa**: A tabela de admin não foi criada

**Solução**:
1. Abra SQL Editor no Supabase
2. Execute o SQL:
```sql
CREATE TABLE admin_credentials (
  id BIGSERIAL PRIMARY KEY,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

INSERT INTO admin_credentials (password_hash) VALUES ('admin123');
```

---

### ❌ "relation 'wines' already exists"
**Causa**: Você tentou criar a tabela que já existe

**Solução**:
- Ignore este erro, a tabela já está criada
- Se quiser recriá-la, delete e crie novamente

---

## Debug Rápido

### 1. Verificar no Console (F12)
```javascript
// Testar conexão
const { supabase } = await import('./config/supabaseClient.js');
const { data, error } = await supabase.from('wines').select('count(*)');
console.log({ data, error });
```

### 2. Verificar Variáveis de Ambiente
```javascript
console.log(import.meta.env.VITE_SUPABASE_URL);
console.log(import.meta.env.VITE_SUPABASE_ANON_KEY);
```

### 3. Visitar Página de Diagnóstico
- Acesse: http://localhost:5173/debug
- Verá status de todas as conexões

---

## Erros Relacionados a Imagens

### ❌ "not authorized to access bucket 'wines'"
**Causa**: RLS está ativado no storage, bloqueando uploads com a chave anônima

**Solução**:
1. Vá para **Storage** no Supabase
2. Clique em **wines** bucket
3. Em **Settings**, ative **Public bucket**
4. Em **Policies**, delete ou desabilite regras que impeçam insert
5. Tente subir a imagem novamente

Se você não tiver permissão para executar SQL no storage, use a interface do Supabase:
1. Vá para **Storage**
2. Selecione o bucket `wines`
3. Em **Settings**, ative **Public bucket**
4. Em **Policies**, delete ou desabilite regras que impeçam insert

> O app usa `VITE_SUPABASE_ANON_KEY` sem login, então precisa de bucket público ou políticas que permitam upload.

---

### ❌ "The object already exists"
**Causa**: Arquivo com mesmo nome já existe

**Solução**: Isso é normal, o app gera nomes únicos com timestamp. Tente novamente, um novo nome será gerado.

---

### ❌ Imagem não aparece mesmo após upload
**Causa**: A imagem foi salva mas a URL não é acessível

**Solução**:
1. Verifique se está usando **VITE_SUPABASE_ANON_KEY** (não service role key)
2. Certifique-se que o bucket é **público** ou configurou políticas de leitura
3. Tente tornar o bucket público:
   - **Storage** → **wines** → **Settings** → **Public bucket** (ON)

---
**Causa**: A senha armazenada no banco é diferente

**Solução**:
1. Abra SQL Editor no Supabase
2. Execute:
```sql
UPDATE admin_credentials SET password_hash = 'admin123';
```

---

## Precisa de Mais Ajuda?

1. 📖 Leia [SETUP.md](./SETUP.md)
2. 🔍 Acesse http://localhost:5173/debug
3. 🐛 Abra console (F12) e procure por mensagens de erro
4. 📱 Verifique se o Supabase está online: https://status.supabase.com
