# Integração ProxyPay (Multicaixa Express)

## 1. Segredos no Supabase

Configure os segredos nas **Edge Functions**, nunca no frontend nem no Git:

- `PROXYPAY_API_TOKEN`: token de API fornecido pelo ProxyPay;
- `PROXYPAY_POS_ID`: POS ID fornecido pelo ProxyPay.

A migration `20261201000000_phase0_security.sql` também precisa ser aplicada. Ela cria a função transacional `activate_proxypay_payment`, disponível apenas para `service_role`.

## 2. Webhook

Use a URL:

`https://[PROJECT-ID].supabase.co/functions/v1/proxypay-webhook`

`supabase/config.toml` declara esse webhook com `verify_jwt = false`, pois o ProxyPay não envia uma sessão do usuário.

**A ausência de JWT não significa confiar no payload:** antes de ativar um plano, a função consulta a transação pelo ID na API oficial do ProxyPay e valida:

- estado concluído;
- usuário, plano e meses;
- valor igual ao pagamento pendente;
- pagamento ainda não processado.

## 3. Fluxo protegido

1. O frontend envia apenas telefone, plano e meses.
2. O backend autentica o usuário e calcula o valor no catálogo server-side.
3. O backend cria o pagamento pendente e usa seu UUID como `Idempotency-Key` do ProxyPay.
4. O ID retornado pelo provedor é gravado no pagamento correspondente.
5. No callback, o backend busca a transação novamente no ProxyPay.
6. Pagamento e assinatura são atualizados em uma única transação SQL.

## 4. Preços atuais

- `essential`: 2.500 Kz/mês;
- `evolution`: 5.000 Kz/mês;
- `personal_trainer`: 15.000 Kz/mês.

Duração aceita: inteiros de 1 a 12 meses. O valor não é mais aceito do navegador.

## 5. Antes de produção

Testar em sandbox: pagamento concluído, pendente, expirado, callback duplicado, ID inexistente, valor divergente e falha da consulta ao provedor. Não testar contra contas reais sem um plano de rollback e reconciliação.
