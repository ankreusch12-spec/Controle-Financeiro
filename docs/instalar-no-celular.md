# Instalar o Assistente Financeiro no celular

A versão instalável fica num link da Vercel, pede **e-mail e senha** e guarda os dados no
**Supabase** (banco grátis). Cada linha do banco pertence a quem fez login: sem login, nada aparece.
As chaves ficam nas configurações da Vercel, nunca neste repositório.

## 1. Supabase (banco + login)

1. Crie uma conta em https://supabase.com (pode entrar com o GitHub) e clique em **New project**.
   Nome: `assistente-financeiro`. Região: **South America (São Paulo)**. Crie uma senha do banco forte e guarde.
2. No menu da esquerda, **SQL Editor** → **New query** → cole todo o arquivo [`supabase/schema.sql`](../supabase/schema.sql) → **Run**.
3. **Authentication** → **Users** → **Add user** → **Create new user**: seu e-mail, uma senha forte, marque **Auto Confirm User**.
4. **Authentication** → **Sign In / Providers**: desligue **Allow new users to sign up** e deixe **Allow anonymous sign-ins** desligado. Salve.
5. **Project Settings** → **API Keys**: copie a **Publishable key** (`sb_publishable_...`).
   **Nunca** use a *secret key* nem a *service_role*. Em **Project Settings** → **Data API** (ou **API**), copie a **Project URL** (`https://xxxx.supabase.co`).

## 2. Vercel (publicar)

1. Em https://vercel.com, **Add New** → **Project** → importe o repositório `Controle-Financeiro`.
2. Antes de clicar em Deploy, abra **Environment Variables** e crie:
   - `SUPABASE_URL` = a Project URL
   - `SUPABASE_PUBLISHABLE_KEY` = a Publishable key
3. Clique em **Deploy**. O link fica parecido com `https://controle-financeiro-xxxx.vercel.app`.

## 3. Celular

- **iPhone (Safari)**: abra o link → botão **Compartilhar** → **Adicionar à Tela de Início**.
- **Android (Chrome)**: abra o link → menu **⋮** → **Instalar app** (ou **Adicionar à tela inicial**).

Entre com o e-mail e a senha do passo 1.3.

## Levar os dados do app do Claude

O app do Claude não deixa baixar arquivos, então peça ao Claude, no projeto, para gerar a cópia
(um arquivo `.json`). No app novo, depois de entrar, toque em **Restaurar cópia** e escolha o arquivo. Depois apague o arquivo baixado: ele tem os seus valores.

## Bom saber

- Toda mudança aprovada no GitHub atualiza o mesmo link sozinha.
- No plano grátis, o Supabase pausa o projeto depois de uma semana sem uso. Se o app não carregar, entre no Supabase e clique em **Restore project**.

## Abrir o cadastro para outras pessoas

1. **SQL**: rode de novo o [`supabase/schema.sql`](../supabase/schema.sql) inteiro (ele só acrescenta a função de excluir conta).
2. **E-mail (SMTP)**: em **Project Settings → Authentication → SMTP Settings**, ligue *Enable Custom SMTP* e preencha com um serviço de e-mail
   (por exemplo, Gmail com senha de app: host `smtp.gmail.com`, porta `465`). Sem isso, os e-mails de confirmação não chegam para quem é de fora.
3. **Endereços**: em **Authentication → URL Configuration**, coloque o link do app em *Site URL* e também em *Redirect URLs*.
4. **Senha**: em **Authentication → Sign In / Providers → Email**, deixe *Confirm email* ligado e *Minimum password length* em 8.
5. **Abrir**: em **Authentication → Sign In / Providers**, ligue *Allow new users to sign up* (deixe *anonymous sign-ins* desligado).
6. (Opcional) Na Vercel, crie a variável `CONTATO_EMAIL` para mostrar um e-mail de contato na política de privacidade.
