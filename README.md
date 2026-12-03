# Controle Financeiro

Ferramentas pessoais de controle financeiro.

## Minhas Dívidas

Página única em `minhas-dividas/index.html`, publicada como artifact no claude.ai.

- **Meu dinheiro**: saldo em débito, limite livre de crédito, renda, cheque especial e meta de poupança.
- **Próximos vencimentos** e **Vencidas e negativadas** (Serasa, SPC, Boa Vista, contas em atraso).
- **Ordem de pagamento**: prioridades primeiro, depois atrasadas, próximos vencimentos e acordos, com o saldo que sobra depois de cada conta.
- **Contas fixas**: marcar "Paguei este mês" registra o pagamento e passa o vencimento para o mês seguinte.
- **Orçamento do mês**: teto por categoria, gastos lançados e aviso a partir de 80% do teto.
- **Histórico**: valor pago por mês e evolução do total em aberto.

### Onde ficam os dados

Os dados **não ficam neste repositório**. No claude.ai a página usa o banco do artifact
(coleções `dividas`, `gastos`, `historico` e `financas`, com leitura e escrita só para a dona).
Aberta fora do claude.ai, ela guarda tudo no `localStorage` do navegador.

O repositório é público: não faça commit de planilhas, extratos ou qualquer arquivo com valores reais.
O `.gitignore` já bloqueia `.xlsx`, `.csv`, `.ofx` e `.pdf`.

Revisão de segurança: [docs/revisao-seguranca.md](docs/revisao-seguranca.md).
