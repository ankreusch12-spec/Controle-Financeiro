# Revisão de segurança: Minhas Dívidas

Data: 03/12/2026. Escopo: `minhas-dividas/index.html` (revisão focada, modo guia da skill `security-audit`).

## Limites de confiança

| Origem dos dados | Quem escreve | Como a página trata |
|---|---|---|
| Banco do artifact (`dividas`, `gastos`, `historico`, `financas`) | Só a dona e editores (regras `read: admin`, `write: admin`) | Texto sempre via `textContent`; números passam por `Number()` |
| Formulários da página | A própria usuária | Validação de valor, data e parcelas antes de salvar |
| `localStorage` (quando o banco não está disponível) | O navegador da usuária | Lido com `try/catch`, tratado como dado |

## O que foi verificado

- **XSS**: nenhum uso de `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, `new Function` ou `document.write`. Todo texto vindo de dados é inserido com `textContent`/`createTextNode`. Gráficos são SVG criados com `createElementNS` e `textContent`.
- **Controle de acesso**: as regras do banco foram testadas com um nível de acesso menor (`interact`): as coleções `dividas` e `financas` aparecem vazias para quem não é dona/editora.
- **Dependências externas**: nenhum script de terceiros. Só a folha de estilos do Google Fonts.
- **Segredos**: nenhuma chave, token ou senha no código.
- **Dados pessoais no repositório**: nenhum. Os dados reais ficam só no banco do artifact. `.gitignore` bloqueia planilhas e extratos.

## Pontos de atenção (risco baixo)

1. **Modo navegador (`localStorage`)**: se a página for aberta fora do claude.ai, os dados ficam sem criptografia no navegador. Evite usar assim em computador compartilhado.
2. **Google Fonts**: o navegador faz uma requisição ao Google para baixar as fontes, o que revela o IP de quem abre a página. Se quiser evitar, dá para trocar por fontes do sistema.
3. **Compartilhamento**: se o artifact for compartilhado com alguém como editor, essa pessoa passa a ver e alterar todos os dados. Compartilhe só como leitura, ou não compartilhe.

Nenhuma vulnerabilidade confirmada.

---

# Revisão de segurança: versão instalável (Vercel + Supabase)

Data: 04/12/2026. Escopo: `minhas-dividas/index.html` (login, banco, cópia de segurança), `scripts/build.mjs`,
`supabase/schema.sql`, `vercel.json`. Revisão focada, modo guia da skill `security-audit`.

## Limites de confiança

| Quem | O que pode | Controle |
|---|---|---|
| Qualquer pessoa com o link | Abrir a página de login | Sem login, o papel `anon` não tem permissão nenhuma na tabela (`revoke all`) |
| Usuária com login | Ler e alterar só as próprias linhas | RLS em `registros`: `auth.uid() = user_id` em select, insert, update e delete (`force row level security`) |
| Quem lê o repositório público | Ver o código | Nenhuma chave nem valor no repo; URL e chave pública entram só no build, pelas variáveis da Vercel |

## O que foi verificado

- **Isolamento dos dados (testado)**: o `schema.sql` foi rodado num PostgreSQL 16 local com papéis `anon` e `authenticated`.
  Uma usuária grava e atualiza os próprios registros; gravar com o `user_id` de outra é recusado pela RLS; outra usuária
  vê 0 linhas e não consegue alterar nem apagar; `anon` recebe *permission denied*; coleção desconhecida é recusada.
- **Fluxo do app (testado)**: com o Supabase simulado no navegador, senha errada mostra erro, senha certa abre o app,
  uma conta nova é gravada e volta após recarregar. Nenhum erro de CSP no console.
- **Chave errada**: o build recusa `sb_secret_...` e JWT com papel diferente de `anon`, para a chave secreta nunca ir parar na página.
- **XSS**: continua sem `innerHTML`/`eval`. A página publicada tem CSP com *hash* dos scripts: só os scripts do próprio app rodam.
  Isso também protege o token de login guardado no navegador.
- **Clickjacking e vazamento**: `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `noindex`.
- **Restaurar cópia**: aceita só JSON do app, até 2 MB, coleções conhecidas e ids de até 100 caracteres; cada registro no banco tem limite de 64 KB.
- **Dependências**: nenhuma biblioteca externa; o login e o banco usam `fetch` direto na API do Supabase.

## Depende de configuração no Supabase (conferir à mão)

1. **Cadastro desligado** (*Allow new users to sign up* = off). Mesmo ligado, um estranho não veria os seus dados (RLS),
   mas poderia criar conta e ocupar espaço do plano grátis.
2. **Login anônimo desligado** (*Allow anonymous sign-ins* = off, o padrão). Ligado, qualquer um ganharia uma sessão de usuário (ainda isolada pela RLS).
3. **Senha forte** e limites de tentativas de login (o Supabase já limita por padrão).

## Pontos de atenção (risco baixo)

1. A sessão de login fica no navegador do celular. Em aparelho compartilhado, use **Sair**.
2. O arquivo de **cópia de segurança** tem todos os valores. Apague depois de usar.
3. O Google Fonts continua revelando o IP a quem abre a página.

Nenhuma vulnerabilidade confirmada.

---

# Revisão de segurança: cadastro aberto

Data: 04/12/2026. Escopo: criar conta, confirmação por e-mail, "Esqueci a senha", "Excluir minha conta" e política de privacidade.
Revisão focada, modo guia da skill `security-audit`.

## O que foi verificado

- **Isolamento entre pessoas (testado)**: a RLS continua igual; uma conta nova começa vazia e não enxerga linhas de ninguém.
- **Excluir conta (testado no PostgreSQL 16)**: `excluir_minha_conta()` apaga só `auth.uid()` (e, em cascata, os registros dela).
  Outra conta continua intacta; sem login (`anon`) dá *permission denied*; sessão sem usuário dá erro. A função é
  `security definer` com `search_path` vazio, e só `authenticated` pode executá-la.
- **Links do e-mail**: a sessão que volta no fim do endereço (`#access_token=...`) só é aceita para os tipos do Supabase
  (`signup`, `recovery`, `invite`, `magiclink`, `email_change`) e é apagada do endereço na hora (`history.replaceState`).
  O `redirect_to` é sempre o próprio site, e o Supabase só aceita endereços da lista de *Redirect URLs*.
- **Descoberta de e-mails cadastrados**: "Esqueci a senha" sempre mostra a mesma mensagem; com confirmação de e-mail
  ligada, o Supabase também não revela se o e-mail já existe no cadastro.
- **Senha**: mínimo de 8 caracteres no app, com confirmação; o Supabase recusa senhas fracas conforme a configuração.
- **Política de privacidade** (`/privacidade.html`): sem scripts, com CSP `default-src 'none'`.

## Depende de configuração no Supabase (conferir à mão)

1. **SMTP próprio**: o e-mail padrão do Supabase só envia para membros da organização e com limite baixo. Sem SMTP próprio, ninguém de fora recebe o link de confirmação.
2. **Site URL e Redirect URLs** com o endereço do app na Vercel.
3. **Confirm email** ligado e **senha mínima** de 8 caracteres (Authentication → Sign In / Providers → Email).
4. **Limites de envio** (Authentication → Rate Limits): manter os padrões. Se aparecer cadastro em massa, ligar CAPTCHA (Turnstile ou hCaptcha) em Attack Protection.

## Ponto de atenção

Abrir o cadastro faz do app um serviço que guarda dados de outras pessoas. A administradora do projeto no Supabase
tem acesso técnico a esses dados; a política de privacidade diz isso com clareza e oferece exportação e exclusão no próprio app.

Nenhuma vulnerabilidade confirmada.
