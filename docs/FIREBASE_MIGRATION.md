# Migração METAFIT para Firebase

## Estado real da configuração — 02/12/2026

### Concluído no console

- Projeto criado: `metafit-nutri`.
- Plano atual: Spark; nenhuma cobrança configurada pelo agente.
- App Web: `METAFIT Nutri Web`.
- Região escolhida: `africa-south1` (Johannesburg), compatível com Functions v2.
- Firestore Standard criado nessa região, em modo de produção com acesso negado por padrão.
- Authentication ativado: email/senha, Google e Apple.
- Domínio OAuth autorizado: `metafitnutri.vercel.app`.
- Vinculação de contas com o mesmo email ativa.
- Gemini do console e Google Analytics desativados durante a criação.

### Pendente no console

- Conta Cloud Billing/Blaze: a tela foi aberta, mas não foi concluída pelo usuário.
- Storage e deploy de Functions dependem dessa etapa.
- Apple Services ID e configuração Apple Developer para login Web.
- VAPID/Web Push certificate para FCM Web.
- Apps Android/iOS, SHA-1 Android, arquivos `google-services.json` e `GoogleService-Info.plist`.
- App Check, backup e migração dos dados reais.

**Não houve deploy de Functions, regras, frontend ou dados.**

## Matriz de versões compatíveis

- Capacitor Core/CLI/Android/iOS: `8.5.1`.
- Capacitor Firebase Authentication/Messaging: `8.6.0`.
- Firebase Web: `12.6.0`.
- Capacitor Splash Screen: `8.0.2`.
- Capacitor Status Bar: `8.0.4`.
- Functions: Node 22 e TypeScript estrito.

Não usar `--force` nem `--legacy-peer-deps` para contornar essa matriz.

## Modelo Firestore

| Coleção | Documento | Origem Supabase | Observações |
|---|---|---|---|
| `profiles` | `{uid}` | `profiles` | Dados pessoais; leitura pelo dono/admin |
| `subscriptions` | `{uid}` | `user_subscriptions` | Escrita somente por Functions; entitlement financeiro |
| `meals` | auto ID | `meal_analyses` | Resultado IA + `imagePath`, nunca URL pública |
| `recipes` | auto ID | `recipes_generated` | Receitas geradas e favoritos |
| `dailyTracking` | `{uid}_{yyyy-mm-dd}` | `daily_tracking` | Peso, água e calorias por dia |
| `workoutHistory` | auto ID | nova persistência | Histórico real de treino |
| `payments` | auto ID | `Pagamentos` | Provider ID, valor, plano, estado e idempotência |
| `affiliates` | `{uid}` | `affiliates` | Código, dados e estado |
| `referrals` | `{referredUid}` | `referrals` | Uma indicação por usuário |
| `commissions` | auto ID | `commissions` | Somente após pagamento aprovado |
| `socialPosts` | auto ID | `social_posts` | Posts; comentários/likes em subcoleções |
| `notifications` | auto ID | `notifications` | Audiência e leitura por usuário |
| `notificationPreferences` | `{uid}` | `notification_preferences` | Preferências por usuário |
| `deviceTokens` | hash SHA-256 do token | `push_subscriptions` | Token FCM, plataforma e estado |
| `notificationDeliveries` | chave de idempotência | novo | Evita duplicação agendada |
| `rateLimits` | hash usuário/ação/janela | novo | Limite distribuído por Functions |

Campos novos usam camelCase. Scripts de migração devem converter explicitamente os nomes do Postgres e timestamps para Firestore Timestamp.

## Storage

- `meal-images/{uid}/{file}`: privado, apenas dono e Functions.
- `receipts/{uid}/{file}`: privado, até 10 MB.
- `social-posts/{uid}/{file}`: autenticado, até 20 MB, validação de mídia.
- Nenhum arquivo administrativo ou `service_role` no frontend.

## Funções já criadas localmente

- `healthCheck`.
- `analyzeMeal`: Firebase ID token, entitlement, rate limit distribuído, IA e Storage privado.
- `sendAdminNotification`: Custom Claim admin, FCM e limpeza de tokens.
- `markNotificationRead`: valida audiência antes de acrescentar o UID.
- `sendScheduledNotifications`: Africa/Luanda, idempotência por janela e FCM.

## Frontend já criado

- Cliente Firebase modular e emuladores.
- `FirebaseAuthContext` e botões Google/Apple.
- Plugins nativos compatíveis para Authentication e Messaging.
- FCM Web com service worker próprio e escopo separado do PWA.
- Registro/remoção de tokens com hash e regras por proprietário.

**Os novos componentes ainda não foram colocados no fluxo principal de produção para evitar login sem dados migrados.**

## Sequência obrigatória

1. Concluir Blaze, Apple Developer e VAPID.
2. Finalizar Functions de pagamentos, perfil, receitas, treino, afiliados e social.
3. Completar regras e testes no Emulator Suite.
4. Integrar Auth no fluxo principal sem quebrar usuários existentes.
5. Exportar Supabase, transformar, importar e reconciliar contagens.
6. Testar Google/Apple/FCM em Web, Android e iOS.
7. Aplicar visual nativo, anamnese, animações e rede social.
8. Staging, revisão, backup, autorização explícita de deploy e cutover.
9. Somente depois remover dependências do Supabase.

## Segurança da transição

- Não alterar plano/assinatura no cliente.
- Não ativar pagamento por OCR isoladamente.
- Validar ProxyPay/Kursinha no provedor e manter idempotência.
- Não usar `service_role`; Functions usa Admin SDK apenas no servidor.
- Não colocar segredos no Git, no chat ou em `VITE_*`.
- Não apagar Supabase antes de backup e reconciliação.
- Não fazer commit/push/deploy sem confirmação explícita.
