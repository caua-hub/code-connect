---
sessionId: session-261228-143705-h9d4
---

# Requirements

### Objetivo
Integrar os formulários do frontend React com os endpoints de autenticação já existentes na API Spring, permitindo cadastro, login e acesso ao perfil autenticado.

### Escopo e critérios de aceite
- O cadastro envia nome, e-mail e senha para `POST /api/users`; diante do `201`, confirma o sucesso e direciona a pessoa para login, pois o cadastro não emite JWT.
- O login envia e-mail e senha para `POST /api/auth/login`; corrige o campo atual “Email ou usuário”, já que a API aceita e-mail, e trata credenciais inválidas e erros de validação.
- Após login, o frontend usa o JWT em `GET /api/users/me` e apresenta nome, e-mail e identificador do perfil autenticado.
- A caixa “Lembrar-me” do login escolhe a persistência: desmarcada usa `sessionStorage`; marcada usa `localStorage`. A opção sem função no cadastro é removida.
- Um perfil sem sessão válida não é exibido; respostas `401` limpam a sessão inválida. A interface de perfil oferece encerramento local da sessão, sem presumir um endpoint de logout.
- Login OAuth/social, persistência de usuários em banco de dados e novos endpoints de negócio ficam fora do escopo.

# Technical Design

### Implementação atual
`apps/web/src/App.jsx` escolhe entre `loginConfig` e `signupConfig` pelo caminho e renderiza `AuthPage`; `AuthForm` repassa o evento de submissão, mas nenhuma página chama a API. Não há cliente HTTP ou provedor de sessão. O frontend já tem Vitest e testes em `App.test.jsx`, `AuthPage.test.jsx` e `AuthForm.test.jsx`.

A API já implementa `AuthController` (`POST /api/auth/login`), `UserController` (`POST /api/users`, `GET /api/users/me`), respostas de erro `ProblemDetail` e validação JWT. `SecurityConfig` mantém a API stateless e libera as rotas de cadastro/login e documentação Swagger, mas não configura CORS.

### Decisões e fluxo
- Criar `AuthProvider` compartilhado para controlar token, perfil, carregamento, erros e operações de login/cadastro; manter chamadas HTTP isoladas em um cliente `authApi`.
- Usar base da API configurável pelo frontend (`VITE_API_BASE_URL`) e permitir no Spring somente as origens web configuradas, incluindo a origem de desenvolvimento local; liberar preflight, `GET`/`POST` e os cabeçalhos `Content-Type`/`Authorization` sem habilitar credenciais de cookies.
- No login, persistir em `sessionStorage` por padrão e em `localStorage` quando “Lembrar-me” estiver marcado. Restaurar a sessão ao iniciar, consultar `/api/users/me` e limpar os dois armazenamentos no logout local ou diante de `401`.
- Usar os caminhos já existentes e acrescentar `/perfil` para a tela protegida, mantendo o roteamento simples de `App.jsx`; não adicionar biblioteca de roteamento.
- Apresentar erros do backend e falhas de rede junto aos formulários, com estado de envio para evitar submissões repetidas. Cadastro bem-sucedido retorna para login, sem simular autenticação automática.

### Contratos
- `POST /api/auth/login`: `{ email, password }` → `{ accessToken, tokenType, expiresIn }`.
- `POST /api/users`: `{ name, email, password }` → `201` e `{ id, name, email }`.
- `GET /api/users/me`: `Authorization: Bearer <accessToken>` → `{ id, name, email }`.
- Erros de validação, credenciais e e-mail duplicado são apresentados usando o `detail`/`title` de `ProblemDetail`, com mensagem de contingência para falhas de rede.

### Componentes e arquivos
**Frontend (`apps/web`):** adicionar `src/services/authApi.js`, `src/config/apiConfig.js`, `src/providers/AuthProvider.jsx` e `src/pages/ProfilePage.jsx`; modificar `src/main.jsx`, `src/App.jsx`, `src/pages/AuthPage.jsx`, `src/components/organisms/AuthForm.jsx`, `src/config/loginConfig.js` e `src/config/signupConfig.js`. Atualizar testes em `src/App.test.jsx`, `src/pages/AuthPage.test.jsx` e `src/components/organisms/AuthForm.test.jsx`; acrescentar testes para cliente e provedor conforme necessário.

**API (`apps/api`):** modificar `src/main/java/com/codeconnect/api/security/SecurityConfig.java` e `src/main/resources/application.properties` para CORS com origens configuráveis; acrescentar teste de preflight/acesso CORS em `src/test/java/com/codeconnect/api/`. Os controllers e contratos atuais não precisam de novos endpoints.

### Diagrama de arquitetura
```mermaid
graph LR
AuthUI[App e telas] --> AuthProvider
AuthProvider --> AuthApi
AuthApi --> SpringSecurity
SpringSecurity --> Controllers[AuthController e UserController]
Controllers --> AuthApi
AuthApi --> AuthProvider
AuthProvider --> Perfil[Perfil protegido]
```

### Riscos
- O navegador bloqueará chamadas entre origens se a origem real do frontend não estiver na configuração CORS; manter essa lista explícita e configurável por ambiente.
- O token persistido em `localStorage` tem maior exposição a XSS do que a sessão em memória; limitar a persistência ao consentimento explícito em “Lembrar-me” e remover o token no logout ou em `401`.
- Os testes atuais afirmam que não há chamadas de autenticação; atualizá-los para verificar o comportamento integrado, em vez de manter essa expectativa obsoleta.

# Testing

### Validação
- Frontend: testes Vitest para submissão de login/cadastro, persistência adequada conforme “Lembrar-me”, mensagens de sucesso/erro, recuperação da sessão, perfil, logout e respostas `401`; executar `pnpm test:web`, `pnpm lint:web` e `pnpm build:web`.
- API: testes Spring/MockMvc para preflight CORS da origem permitida, rejeição de origem não permitida e acesso autenticado ao perfil; manter as verificações existentes de login e cadastro. Executar `pnpm test:api` (ou o Maven Wrapper incluído no Windows).
- Verificar manualmente em execução local os três fluxos web com API ativa, incluindo envio do cabeçalho Bearer e recarga da rota `/perfil`.

# Delivery Steps

### ✓ Step 1: Habilitar cliente web e CORS da API
O frontend consegue alcançar a API configurada e o Spring aceita somente as origens web autorizadas.
- Adicionar configuração do endereço-base da API e o módulo `apps/web/src/services/authApi.js` para requisições JSON e interpretação consistente de respostas e erros.
- Configurar CORS em `apps/api/src/main/java/com/codeconnect/api/security/SecurityConfig.java` e as origens permitidas em `apps/api/src/main/resources/application.properties`, incluindo preflight e o cabeçalho Bearer.
- Acrescentar testes MockMvc para preflight e origem não autorizada; cobrir no cliente web respostas de erro e falhas de rede.

### ✓ Step 2: Integrar cadastro e login com estado de autenticação
Os formulários existentes enviam os dados corretos e apresentam feedback de cadastro e login.
- Criar `apps/web/src/providers/AuthProvider.jsx` e envolver a aplicação em `src/main.jsx` para compartilhar estado e operações de autenticação.
- Conectar `AuthPage.jsx` e `AuthForm.jsx` aos contratos `POST /api/users` e `POST /api/auth/login`; mostrar estados de envio, sucesso e erros do backend.
- Atualizar `loginConfig.js` para aceitar e validar e-mail; fazer “Lembrar-me” selecionar `sessionStorage` ou `localStorage` e remover a opção sem função de `signupConfig.js`.
- Atualizar testes dos formulários e do provedor para cobrir payloads, persistência escolhida, cadastro bem-sucedido sem auto-login e credenciais inválidas.

### * Step 3: Adicionar perfil autenticado e ciclo de sessão
A pessoa autenticada pode consultar o perfil, restaurar a sessão da aba e encerrá-la localmente.
- Criar `apps/web/src/pages/ProfilePage.jsx` e ligar a rota `/perfil` em `App.jsx` ao estado do `AuthProvider`.
- Ao iniciar, restaurar o token disponível e buscar `GET /api/users/me` com `Authorization: Bearer`; exibir `id`, `name` e `email` e tratar carregamento e falha de autorização.
- Implementar encerramento local removendo tokens dos dois armazenamentos; redirecionar ao login se `/me` responder `401`.
- Atualizar testes de `App` e adicionar cobertura de perfil, recarga/restauração, logout e token inválido; validar frontend com testes, lint e build e API com `pnpm test:api`.