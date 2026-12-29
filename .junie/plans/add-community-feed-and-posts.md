---
sessionId: session-261228-195922-9b2b
---

# Requirements

### Visão e objetivo
Entregar um feed público responsivo do Code Connect e páginas de detalhe/publicação de projetos, integradas à API existente. A interface segue o tema escuro com destaque verde, cartões de projetos, busca e filtros no topo e navegação lateral.

### Escopo
- Mostrar feed, detalhes, autor, tags, contagens de curtidas/comentários e ordenação Recentes/Relevantes.
- Permitir que visitantes pesquisem e leiam publicações; somente usuários autenticados podem publicar, curtir ou comentar.
- Usar a sessão existente para trocar a ação do menu entre Login e Sair e respeitar o JWT também na API.
- Persistir posts, curtidas e comentários no PostgreSQL; adicionar migrations e seed idempotente de posts mockados.
- Fornecer placeholder visual quando a thumbnail estiver vazia ou falhar ao carregar.
- Reaproveitar um layout compartilhado entre feed e detalhe e componentes comuns dos cartões.

### Critérios de aceite
- A rota inicial exibe publicações vindas do backend; detalhes e autores são navegáveis e a grade adapta-se a telas menores.
- Após autenticação bem-sucedida, a navegação termina no feed (`/`), que carrega a sessão e disponibiliza as ações autenticadas de publicação e interação; `/perfil` continua acessível pela navegação lateral.
- Busca textual e filtros por tag são executados no backend; Recentes ordena por data e Relevantes usa a relevância textual ou engajamento quando não há termo.
- Visitantes conseguem ler, mas tentativas de publicar, curtir ou comentar exigem login tanto na interface quanto no backend.
- Usuários autenticados podem publicar e adicionar/remover curtidas e enviar comentários; contagens e estado de curtida refletem as operações persistidas.
- O seed gera exemplos representativos com imagens locais disponíveis e uma publicação sem thumbnail continua renderizando sem imagem quebrada.

### Fora de escopo
Upload/armazenamento de arquivos de imagem, autenticação nova e conteúdo próprio para a página Sobre nós.

# Technical Design

### Implementação atual
- A API já tem JPA/PostgreSQL em `apps/api/pom.xml`, configuração de conexão e `spring.jpa.hibernate.ddl-auto=update` em `apps/api/src/main/resources/application.properties`, e banco local em `compose.yaml`; ainda não há ferramenta de migration.
- `User`/`UserRepository` e `UserController`/`UserService` estabelecem o modelo e o padrão de persistência. `SecurityConfig` autoriza rotas explicitamente, e `JwtAuthenticationFilter` disponibiliza o JWT cujo `sub` identifica o usuário.
- O frontend usa navegação própria com `history` em `apps/web/src/App.jsx`; `AuthProvider` mantém token e perfil, e `services/authApi.js` centraliza chamadas `fetch`. O callback de login atualmente navega para `/perfil`; `FeedPage` consome o token da sessão e `CommunityLayout` já condiciona as ações de publicar e sair à autenticação. Tailwind está configurado em `index.css`; Vitest e Testing Library já estão instalados.
- Há imagens de projeto em `apps/web/public/Imagens Cards`; `App.test.jsx` e os testes de API com `MockMvc` mostram as convenções de validação existentes.

### Decisões e desenho
- Manter o módulo coeso em torno de `PostController` → `PostService` → repositórios: a escolha segue o padrão controller/service existente e centraliza as transações de interações relacionadas a posts.
- Adotar Flyway com migrations SQL e passar `ddl-auto` para validação do schema. Incluir migration inicial compatível com a tabela `users` atual e baseline apropriado para bancos já inicializados, evitando que a primeira migration falhe em instalações existentes.
- Implementar busca textual nativa do PostgreSQL, com vetor/index GIN sobre conteúdo pesquisável e consulta/ranking no servidor; tags selecionadas também são parâmetros do endpoint, nunca filtros exclusivamente no navegador.
- Estrutura de interação: `Post` relaciona autor, conteúdo e tags; `PostLike` tem unicidade por post/usuário; `Comment` relaciona texto, autor e post. Migrations adicionam chaves estrangeiras, índices, validações e colunas opcionais de thumbnail. Seed de demonstração idempotente cria autores não autenticáveis e posts mockados com IDs estáveis.

```mermaid
graph LR
  CL[CommunityLayout] --> F[FeedPage]
  CL --> D[PostDetailPage]
  F --> PA[PostsApi]
  D --> PA
  PA --> PC[PostController]
  PC --> PS[PostService]
  PS --> PR[PostRepositories]
  PR --> DB[PostgreSQL]
  AP[AuthProvider] --> F
  AP --> D
```

### Contratos e componentes
- API de leitura pública: `GET /api/posts?query=&tag=&sort=recent|relevant` e `GET /api/posts/{id}`. A resposta inclui conteúdo de apresentação, autor, tags, thumbnail opcional, contagens e estado `likedByCurrentUser` quando houver sessão.
- API de escrita autenticada: `POST /api/posts`, `POST /api/posts/{id}/likes`, `DELETE /api/posts/{id}/likes` e `POST /api/posts/{id}/comments`. O autor é derivado do `sub` do JWT, nunca de um ID enviado pelo cliente; requests usam validação Jakarta.
- `PostService` controla autorização de domínio, transações, agregação de contagens, busca/ranking e persistência de likes/comentários; `PostController` declara os contratos HTTP. `SecurityConfig` abre somente os `GET`s do feed/detalhe e exige autenticação para mutações; CORS permite os métodos HTTP usados.
- `CommunityLayout` envolve feed e detalhe com navegação lateral. `PostCard` e componentes compartilhados de mídia/autor/contadores reutilizam a apresentação entre a grade e a página de detalhe. `PostThumbnail` lida com URL ausente ou erro de carregamento e mostra placeholder local.
- `App.jsx` mantém as rotas próprias de feed, detalhe e publicação, preservando `/login`, `/cadastro` e `/perfil`; após login bem-sucedido deve navegar para `/` para exibir o feed com a sessão recém-salva. `PostsApi` segue o padrão de `authApi.js`, enviando bearer token quando disponível; botões de mutação encaminham visitantes para Login. O formulário de publicação permite informar uma URL opcional de thumbnail, sem upload de arquivos.
- Feed e detalhe usam os recursos disponíveis em `apps/web/public/Imagens Cards`; sidebar alterna Login/Sair via `useAuth`, conserva links de Feed/Perfil/Sobre nós e não pressupõe implementação de conteúdo para Sobre nós.

# Testing

### Validação
- API: ampliar testes `@SpringBootTest`/`MockMvc` para leitura sem token, restrição das mutações, JWT válido, validação de payload, busca textual/tag, ordenação, contagens e resposta 404; verificar migration e seed idempotente no PostgreSQL do projeto.
- Frontend: testar com Vitest/Testing Library os estados de feed (carregando, vazio, erro), busca/filtro/ordenação enviados à API, navegação para detalhe, thumbnail ausente/com falha e visibilidade das ações por sessão.
- Validar as operações autenticadas de publicação, curtida/descurtida e comentário com interações observáveis, sem testar detalhes internos dos componentes.
- Para o fluxo de autenticação pós-login, atualizar `apps/web/src/App.test.jsx` para verificar a rota `/`, publicações carregadas com a sessão e ações autenticadas visíveis após login normal e com “Lembrar-me”; manter as verificações de armazenamento do token.
- Validar frontend com `pnpm --filter @code-connect/web exec vitest run --pool=threads --maxWorkers=1`, `pnpm lint:web` e `pnpm build:web`; a suíte da API já foi executada para as mudanças de backend anteriores.

# Delivery Steps

### ✓ Step 1: Criar modelos, migrations e seed de publicações
O PostgreSQL passa a ter schema versionado para publicações e interações, com dados de demonstração repetíveis.
- Adicionar Flyway ao `apps/api/pom.xml` e migrations SQL para compatibilizar `users` existente e criar posts, tags, curtidas e comentários com constraints/índices.
- Atualizar `application.properties` para Flyway administrar o schema e Hibernate validá-lo, incluindo compatibilidade com bancos já inicializados.
- Criar modelos e repositórios JPA no pacote `com.codeconnect.api.post`, referenciando `User` para autoria e identificando curtidas duplicadas por usuário/post.
- Implementar seed idempotente com autores de demonstração não autenticáveis e posts mockados, aproveitando seis imagens locais de `apps/web/public/Imagens Cards` e incluindo ao menos uma thumbnail ausente.

### ✓ Step 2: Implementar leitura pública, busca textual e escrita protegida na API
A API oferece feed/detalhe público e operações de publicação, curtida e comentário restritas a sessões válidas.
- Criar `PostController` e `PostService` para listar, detalhar, criar posts e processar interações sob o recurso de posts.
- Implementar busca full-text PostgreSQL, filtro por tags e ordenações Recentes/Relevantes no servidor, com contagens e estado de curtida por usuário.
- Derivar autoria do JWT em `JwtAuthenticationFilter`/`@AuthenticationPrincipal`; ajustar `SecurityConfig` e CORS para leitura anônima e métodos de mutação autenticados.
- Validar os contratos com testes `MockMvc` cobrindo acesso anônimo, autorização, erros de validação, query/tag/ordenação e operações persistidas.

### ✓ Step 3: Construir shell compartilhado e telas de feed/detalhe
Feed e detalhe apresentam publicações da API dentro de um layout comum e adaptável, sem quebrar login/cadastro/perfil.
- Estender `App.jsx` com rotas próprias para feed, detalhe e publicação, mantendo as rotas de autenticação existentes.
- Criar `CommunityLayout` com sidebar escura e responsiva, incluindo Feed, Perfil, Sobre nós e ação Login/Sair ligada a `useAuth`.
- Implementar `PostsApi`, `FeedPage`, `PostDetailPage`, `PostCard` e componentes compartilhados de autor/contadores usando Tailwind já configurado.
- Conectar consulta, filtros de tag, ordenação e busca à API; implementar estados de carregamento/vazio/erro e placeholder de thumbnail ausente ou quebrada.
- Acrescentar testes Vitest/Testing Library para navegação, filtros, carregamento, layout responsivo observável e fallback de imagem.

### ✓ Step 4: Adicionar publicação, curtidas e comentários autenticados
Usuários logados conseguem criar posts e interagir no detalhe, enquanto visitantes recebem um caminho claro para autenticar-se.
- Criar formulário de publicação com título, resumo, conteúdo, tags e URL de thumbnail opcional, enviando o token armazenado em `AuthProvider`.
- Adicionar ações de curtir/descurtir e formulário/listagem de comentários no detalhe, atualizando estados e contagens após respostas da API.
- Ocultar ou encaminhar ações de escrita para Login quando não houver sessão; manter a proteção de autorização correspondente no backend.
- Testar os fluxos observáveis de publicar, curtir, comentar, erro de API e experiência de visitante com Vitest/Testing Library; executar lint/build do frontend e testes Maven da API.

###   Step 5: Direcionar login bem-sucedido para o feed autenticado
Após autenticar, a pessoa chega à rota `/` com o token ativo e pode usar os recursos de interação do feed.
- Alterar o destino de sucesso em `apps/web/src/App.jsx` de `/perfil` para `/`, sem modificar o tratamento de erros de login, cadastro ou a rota protegida de perfil.
- Atualizar os testes de integração em `apps/web/src/App.test.jsx` para confirmar a rota/feed após login e login com “Lembrar-me”, além de verificar que a sessão é usada nas requisições e que a navegação autenticada fica disponível.
- Executar os testes do frontend, lint e build para validar a mudança localizada.