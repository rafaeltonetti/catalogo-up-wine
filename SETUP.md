# 🍷 Catálogo Up Wine - Guia de Configuração

## ✅ Próximos Passos

### 1. Configurar Banco de Dados Supabase

#### Criar conta e projeto
1. Acesse [supabase.com](https://supabase.com)
2. Crie uma conta (use GitHub para facilitar)
3. Crie um novo projeto
4. Copie as credenciais em **Settings > API**

#### Criar tabelas no Supabase

Execute as seguintes queries no SQL Editor:

```sql
-- Tabela de vinhos
CREATE TABLE wines (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  country VARCHAR(100),
  region VARCHAR(100),
  grape VARCHAR(100),
  type VARCHAR(50),
  sweetness VARCHAR(50),
  category VARCHAR(50),
  year INTEGER,
  price DECIMAL(10, 2),
  rating INTEGER,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Tabela de credenciais do admin
CREATE TABLE admin_credentials (
  id BIGSERIAL PRIMARY KEY,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Inserir senha padrão (admin123)
INSERT INTO admin_credentials (password_hash) VALUES ('admin123');
```

#### Configurar Storage para imagens

1. Vá para **Storage** no Supabase
2. Clique em **Create a new bucket**
3. Nome: `wines`
4. Deixe **Public bucket** ativado (ON)
5. Clique **Create bucket**

> O app usa a chave anônima e não faz login no Supabase, então o bucket deve ser público para permitir upload e leitura.

#### Desabilitar RLS no Storage (para desenvolvimento)

Use a interface do Supabase para ajustar o bucket `wines`:
1. Vá para **Storage** no Supabase
2. Selecione o bucket `wines`
3. Em **Settings**, ative **Public bucket**
4. Em **Policies**, delete ou desabilite regras que impeçam upload de objetos

> Se você não for owner do projeto, o comando SQL abaixo pode falhar com `must be owner of table objects`.
> Use a interface do Storage em vez disso.

⚠️ **Importante**: Em produção, configure políticas RLS adequadas!

### 2. Adicionar credenciais do Supabase

1. Edite o arquivo `.env.local` na raiz do projeto
2. Substitua as variáveis com suas credenciais:
   ```
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anonima
   ```

### 3. Verificar Conexão

#### Opção 1: Página de Diagnóstico (Recomendado)
1. Inicie o servidor: `npm run dev`
2. Acesse: http://localhost:5173/debug
3. Aguarde os testes rodarem
4. Verá ✅ se conectou ou ❌ se há erro

#### Opção 2: Indicador Visual no App
- Um indicador aparece no canto inferior direito
- 🟢 Verde = Conectado
- 🔴 Vermelho = Erro
- ⏳ Cinza = Testando

#### Opção 3: Console do Navegador
1. Abra F12 (DevTools)
2. Vá para aba "Console"
3. Procure por mensagens de erro do Supabase

### 3. Estrutura do Projeto

```
src/
├── App.jsx                 # Roteamento principal
├── pages/
│   ├── CatalogPage.jsx    # Página pública do catálogo
│   └── AdminPage.jsx      # Página protegida do admin
├── services/
│   ├── wineService.js     # CRUD de vinhos (Supabase)
│   ├── authService.js     # Autenticação do admin
│   └── imageService.js    # Upload de imagens
├── components/
│   └── UI.jsx             # Componentes reutilizáveis
└── config/
    └── supabaseClient.js  # Configuração do Supabase
```

## 🔐 Segurança

### Senhas do Admin
- A senha está armazenada no banco de dados Supabase
- **NUNCA** coloque senhas no código
- Mude a senha padrão (`admin123`) após configurar

### Autenticação
- Use tokens de sessão com expiração
- Implemente autenticação real do Supabase em produção
- Configure RLS (Row Level Security) para proteger dados

## 🚀 Executando o Projeto

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build para produção
npm run build
```

## 📝 Recursos Adicionados

- ✅ Separação de rotas (Catálogo e Admin)
- ✅ Integração com Supabase
- ✅ CRUD de vinhos no banco de dados
- ✅ Upload de imagens
- ✅ Autenticação de admin
- ✅ Componentes reutilizáveis

## ⚠️ TODO (Implementar depois)

- [ ] Autenticação real do Supabase
- [ ] Upload de imagens com validação
- [ ] Busca full-text no Supabase
- [ ] Dashboard de estatísticas
- [ ] Controle de acesso mais avançado
- [ ] Sistema de backups automáticos

## 🔧 Troubleshooting

### Conexão recusada / Erro 404
**Problema**: Página de debug mostra ❌ na tabela "wines"

**Solução**:
1. Abra https://app.supabase.com
2. Vá para SQL Editor
3. Execute o SQL em "Criar tabelas no Supabase" novamente
4. Recarregue a página de debug

### Variáveis de ambiente vazias
**Problema**: `.env.local` mostra ❌

**Solução**:
1. Certifique-se que o arquivo `.env.local` existe
2. Reinicie o servidor: `Ctrl+C` e depois `npm run dev`
3. Limpe o cache: `npm cache clean --force`

### Chave de API inválida
**Problema**: "Authentication failed" no console

**Solução**:
1. Copie novamente a chave de https://app.supabase.com/project/YOUR_PROJECT/settings/api
2. Certifique-se que copiou **VITE_SUPABASE_ANON_KEY** (não API KEY da service role)
3. Atualize `.env.local`

### Tabelas não existem
**Problema**: "relation does not exist"

**Solução**:
1. Abra SQL Editor no Supabase
2. Execute o SQL para criar tabelas
3. Aguarde a execução completar
4. Teste novamente

## 📞 Suporte

Para dúvidas sobre Supabase: [docs.supabase.com](https://docs.supabase.com)
