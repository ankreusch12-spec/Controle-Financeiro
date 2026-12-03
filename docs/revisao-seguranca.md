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
