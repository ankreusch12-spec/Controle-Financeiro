# Controle Financeiro

Ferramentas pessoais de controle financeiro.

## Assistente Financeiro (antigo Minhas Dívidas)

Página única em `minhas-dividas/index.html`, publicada como artifact no claude.ai.

- **Meu dinheiro**: saldo em débito, limite livre de crédito, renda, cheque especial e caixinha (livre e trancada até uma data).
- **Menu em abas**: Contas (as que você paga, com próximos vencimentos e atrasadas), Negativadas (Serasa, SPC, Boa Vista, separadas do dia a dia). (Orçamento e Histórico foram retirados do menu.)
- **Contas**: Próximos vencimentos (só do mês), Vencidas e Contas pagas no mês; Meu dinheiro mostra débito e crédito separados, com o que fica depois das contas do mês.
- **Seletor de mês** no topo da aba Contas: mês atual e o próximo (meses fechados aparecem a partir de dez/2026), com Renda, Contas do mês, Falta pagar e Resultado; as tabelas seguem o mês escolhido e a renda de meses futuros é ajustável.
- **Contas fixas**: marcar "Paguei este mês" registra o pagamento e passa o vencimento para o mês seguinte.

### Onde ficam os dados

Os dados **não ficam neste repositório**. No claude.ai a página usa o banco do artifact
(coleções `dividas`, `gastos`, `historico` e `financas`, com leitura e escrita só para a dona).
Aberta fora do claude.ai, ela guarda tudo no `localStorage` do navegador.

Na **versão instalável** (Vercel), a página pede e-mail e senha e guarda os dados no Supabase,
numa tabela em que cada pessoa só enxerga as próprias linhas. Passo a passo: [docs/instalar-no-celular.md](docs/instalar-no-celular.md).

O repositório é público: não faça commit de planilhas, extratos ou qualquer arquivo com valores reais.
O `.gitignore` já bloqueia `.xlsx`, `.csv`, `.ofx` e `.pdf`.

Revisão de segurança: [docs/revisao-seguranca.md](docs/revisao-seguranca.md).
