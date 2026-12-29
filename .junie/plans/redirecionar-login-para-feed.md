---
sessionId: session-261228-233222-8m7n
---

# Requisitos

### Objetivo
Após um login bem-sucedido, encaminhar o usuário para o feed (`/`) em vez da página de confirmação de perfil (`/perfil`), mantendo sua sessão autenticada ativa para as interações.

### Escopo
- O feed existente continua sendo a página inicial e permanece acessível sem login para leitura.
- Com sessão ativa, o usuário pode publicar pelo controle `Publicar` em `CommunityLayout`; curtidas e comentários já estão disponíveis no detalhe da publicação.
- `/perfil` continua disponível pela navegação existente.
- Não criar novas funcionalidades de feed nem alterar endpoints ou regras da API.

# Design técnico

### Implementação atual
`App.jsx` recebe o resultado de `useAuth()` e, ao concluir o login, atualmente chama `navigate('/perfil')`. O `AuthProvider` mantém o token; `FeedPage` o envia a `getPosts`; `CommunityLayout` usa a sessão para oferecer publicar/sair. `PostDetailPage` implementa curtidas e comentários, e `PostCreatePage` envia novas publicações com o token. A API já protege essas operações autenticadas.

### Alteração proposta
Trocar o destino pós-login bem-sucedido para `/`, a rota existente do feed. Manter intactos o armazenamento da sessão, o fluxo de erro de login, a rota `/perfil` e as proteções atuais. Não são necessárias alterações no backend.

### Fluxo relevante
```mermaid
graph LR
  Login[Login em App] --> Auth[AuthProvider mantém token]
  Auth --> Feed[FeedPage carrega feed com token]
  Feed --> Layout[CommunityLayout oferece Publicar]
  Feed --> Detail[Detalhe permite curtir e comentar]
  Layout --> Create[PostCreatePage publica com token]
  Detail --> API[API de posts autenticada]
  Create --> API
```

# Validação

### Cobertura
- Atualizar `apps/web/src/App.test.jsx` para verificar que um login bem-sucedido, com ou sem “Lembrar-me”, termina no feed e carrega as publicações com o token recebido; manter cobertura de `/perfil` acessível diretamente.
- Reaproveitar os testes existentes em `PostDetailPage.test.jsx` e `PostCreatePage.test.jsx`, que verificam curtidas, comentários e criação de publicação com o token da sessão.

### Comandos
Executar `pnpm test:web`, `pnpm lint:web` e `pnpm build:web` na raiz.

# Delivery Steps

### ✓ Step 1: Direcionar login bem-sucedido ao feed
Após autenticar, a aplicação abre a rota existente do feed e mantém a sessão disponível para seus componentes.
- Em `apps/web/src/App.jsx`, substituir o destino pós-login `/perfil` pela rota `/`.
- Preservar a inicialização do feed, o fluxo de erro de autenticação e as demais navegações.
- Em `apps/web/src/App.test.jsx`, atualizar os cenários de login para confirmar que a página de feed é exibida após a autenticação.

### ✓ Step 2: Cobrir a continuidade da sessão nas ações do feed
Os testes confirmam que a sessão obtida no login acompanha o carregamento do feed e que o perfil continua acessível sem quebrar as interações autenticadas existentes.
- Completar `apps/web/src/App.test.jsx` com resposta de feed e asserção de requisição autenticada contendo o token Bearer após o login.
- Manter a verificação de `/perfil` como rota secundária e revisar os testes já existentes em `PostDetailPage.test.jsx` e `PostCreatePage.test.jsx` para curtidas, comentários e publicação com token.
- Validar a suíte web, o lint e o build pelos scripts `pnpm test:web`, `pnpm lint:web` e `pnpm build:web`.