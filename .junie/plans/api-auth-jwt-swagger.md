---
sessionId: session-261226-183346-5hic
---

# Requirements

### Objetivo
Implementar na API Spring os três endpoints solicitados: cadastro de usuário, login com JWT e consulta dos dados do usuário autenticado. Documentar entradas e saídas com Swagger/OpenAPI.

### Escopo e critérios de aceite
- `POST /api/users`: recebe nome, email e senha; valida os campos, rejeita email duplicado e responde com os dados do usuário sem expor a senha ou seu hash.
- `POST /api/auth/login`: recebe email e senha; credenciais válidas retornam um JWT bearer e metadados de expiração; inválidas retornam `401`.
- `GET /api/users/me`: exige `Authorization: Bearer <token>` válido e retorna somente o usuário autenticado; token ausente ou inválido retorna `401`.
- Os usuários ficam em uma coleção mantida em memória pela aplicação, sem ORM, banco externo ou migração; os dados são perdidos ao reiniciar a API.
- Senhas são armazenadas com hash BCrypt, nunca em texto puro. Emails são tratados sem distinção entre maiúsculas e minúsculas para impedir duplicatas equivalentes.
- OpenAPI descreve os schemas de request/response, códigos de erro e autenticação bearer para o endpoint protegido.

### Fora de escopo
Integração com `apps/web`, persistência durável, refresh/logout, recuperação de senha e outros endpoints.

# Technical Design

### Implementação atual
`apps/api/pom.xml` inclui apenas `spring-boot-starter-webmvc` e `spring-boot-starter-webmvc-test`. `ApiApplication.java` inicializa o contexto; não existem controllers, serviços, segurança ou armazenamento de negócio. `ApiApplicationTests.java` cobre somente `contextLoads`.

### Decisões e fluxo
Adotar a opção escolhida: filtro próprio `OncePerRequestFilter`, registrado na `SecurityFilterChain` do Spring Security, com sessão stateless. O filtro valida bearer JWT por meio de APIs JWT mantidas do Spring Security e estabelece o principal autenticado; não implementar criptografia/tokenização manual. Cadastro e login ficam públicos, enquanto `/api/users/me` exige autenticação.

```mermaid
graph LR
  C[AuthController] --> A[AuthService]
  A --> R[InMemoryUserRepository]
  A --> J[JwtService]
  Q[Bearer request] --> F[JwtAuthenticationFilter]
  F --> J
  F --> S[SecurityContext]
  S --> U[UserController]
  U --> R
```

Usar `InMemoryUserRepository` singleton baseado em coleção Java em memória; persistir apenas `passwordHash` BCrypt. Assinar tokens com chave segura não versionada e configuração apropriada ao modo volátil do MVP; sem segredo hardcoded no repositório. Tokens incluem identidade do usuário, emissão e expiração. Reiniciar a aplicação apaga usuários e invalida tokens emitidos pelo processo anterior.

### Contratos HTTP
- `POST /api/users`: request `{ name, email, password }`; resposta `201` com `{ id, name, email }`. Email duplicado resulta em `409`; entrada inválida em `400`.
- `POST /api/auth/login`: request `{ email, password }`; resposta `200` com `{ accessToken, tokenType, expiresIn }`, sendo `tokenType` `Bearer`; credenciais inválidas resultam em `401`.
- `GET /api/users/me`: resposta `200` com `{ id, name, email }`; sem senha/hash na representação. JWT ausente ou inválido resulta em `401`.

Documentar os três contratos, schemas e esquema bearer no Swagger UI. Centralizar erros de validação/negócio em respostas HTTP consistentes.

### Arquivos e componentes
- Atualizar `apps/api/pom.xml` com Spring Security, APIs JWT do Spring Security e starter Springdoc compatível com Spring Boot 4.
- Adicionar componentes sob `apps/api/src/main/java/com/codeconnect/api/`: `user/User.java`, `user/InMemoryUserRepository.java`, `user/UserController.java`, `user/UserService.java`; `auth/AuthController.java`, `auth/AuthService.java`, `auth/JwtService.java`, `auth/JwtAuthenticationFilter.java` e DTOs de cadastro/login/token; `security/SecurityConfig.java`; `config/OpenApiConfig.java`; `exception/ApiExceptionHandler.java`.
- Adicionar testes HTTP em `apps/api/src/test/java/com/codeconnect/api/` para contratos, autenticação e erros; manter o teste de contexto existente.

# Testing

### Validação
Executar os testes Maven da API (`pnpm test:api` ou `apps/api/mvnw.cmd -f apps/api/pom.xml test`) e a verificação de empacotamento (`pnpm build:api`).

### Cenários essenciais
- Cadastro válido retorna `201`, expõe somente os campos públicos e permite verificar que a senha foi armazenada em hash.
- Dados obrigatórios inválidos retornam `400`; email repetido, inclusive com diferenças de caixa, retorna `409`.
- Login válido retorna JWT utilizável; senha ou email incorretos retornam `401`.
- Perfil retorna os dados correspondentes ao principal do token; requisição sem bearer, token malformado, expirado ou inválido retorna `401`.
- OpenAPI/Swagger sobe no contexto e descreve requests, responses, status relevantes e bearer security.

# Delivery Steps

### ✓ Step 1: Preparar dependências e infraestrutura de segurança e OpenAPI
A API tem dependências para segurança JWT e documentação Swagger/OpenAPI, com configuração stateless inicial.
- Atualizar `apps/api/pom.xml` com Spring Security, suporte JWT do Spring Security e Springdoc compatível com Spring Boot 4.
- Criar `security/SecurityConfig.java` com cadeia stateless e registro do filtro JWT personalizado, mantendo cadastro e login públicos e a rota de perfil protegida.
- Criar `config/OpenApiConfig.java` e registrar o esquema bearer para a documentação Swagger UI.
- Não adicionar banco, ORM nem segredo versionado.

### ✓ Step 2: Implementar cadastro e armazenamento volátil de usuários
`POST /api/users` cadastra usuários validados em memória e nunca devolve senha ou hash.
- Criar modelo `User` e `InMemoryUserRepository` singleton com coleção em memória e busca de email sem distinção de caixa.
- Implementar DTOs, validação e fluxo de cadastro em `UserService`/`AuthController` ou controller de usuários conforme a divisão definida.
- Armazenar senha usando BCrypt; responder `201`, `400` para entrada inválida e `409` para email duplicado.
- Adicionar testes HTTP para cadastro, duplicidade, validação e ausência de dados secretos na resposta.

### ✓ Step 3: Implementar login e emissão de JWT
`POST /api/auth/login` valida credenciais e emite um bearer JWT com expiração.
- Implementar `AuthService` e `JwtService` para comparar o hash BCrypt e emitir token assinado usando APIs JWT mantidas do Spring Security.
- Definir claims de identidade, emissão e expiração; manter a chave fora do código versionado e coerente com o armazenamento volátil do MVP.
- Documentar request, resposta e erros de login no OpenAPI.
- Testar credenciais corretas/incorretas e validar que o token emitido é aceito pelo decodificador.

### ✓ Step 4: Proteger e documentar a consulta do perfil autenticado
`GET /api/users/me` retorna apenas o perfil do principal autenticado e rejeita tokens ausentes ou inválidos.
- Implementar `JwtAuthenticationFilter` como `OncePerRequestFilter`, validar bearer JWT e preencher o `SecurityContext` para requisições protegidas.
- Implementar `UserController` para obter o usuário autenticado pelo identificador do token e responder com DTO público sem senha.
- Adicionar tratamento uniforme de erros e documentação de segurança/schema/status da rota no Swagger/OpenAPI.
- Testar perfil autorizado, ausência de token, token malformado/expirado/inválido e executar `pnpm test:api` e `pnpm build:api`.