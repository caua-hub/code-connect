# Guia do projeto Code Connect

## Visão geral e arquitetura

Este repositório é um monorepo pnpm com dois aplicativos independentes em `apps/`:

- `apps/web`: frontend React servido e compilado pelo Vite.
- `apps/api`: backend Java com Spring Boot, gerenciado pelo Maven.

O frontend e a API ainda não estão integrados. A aplicação web é essencialmente o template inicial React/Vite; a API contém somente a inicialização do Spring Boot. Não há, neste momento, camadas de domínio ou negócio estabelecidas; não presuma contratos, fluxos ou padrões que ainda não estejam implementados.

## Tecnologias e dependências

- Workspace: pnpm `12.30.1`, definido em `package.json` e `pnpm-lock.yaml`; os pacotes do workspace são descobertos por `apps/*` em `pnpm-workspace.yaml`.
- Frontend: JavaScript com módulos ES e JSX, React `19.3.1`, React DOM `19.3.1`, Vite `8.4.5` e `@vitejs/plugin-react` `6.3.1`.
- Qualidade do frontend: Oxlint `1.98.0`, com plugins `react` e `oxc`; `react/rules-of-hooks` é erro e `react/only-export-components` é aviso.
- Runtime do frontend: usar Node.js compatível com Vite/Oxlint (`^20.19.0 || >=22.12.0`). O workspace não declara versão de Node em `engines`.
- Backend: Java `25`, Spring Boot `4.0.11`, Spring MVC e Maven `3.10.2` pelo Maven Wrapper (`apps/api/.mvn/wrapper/maven-wrapper.properties`).
- Testes backend: dependência `spring-boot-starter-webmvc-test` e teste JUnit Jupiter fornecidos pela configuração Spring Boot.
- Não há TypeScript, roteador de frontend, biblioteca cliente HTTP, framework de persistência, driver de banco ou framework de migração declarados.

## Organização, componentes e responsabilidades

### Raiz

- `package.json`: atalhos de desenvolvimento, lint, testes e build dos aplicativos.
- `pnpm-workspace.yaml`: inclui os pacotes sob `apps/*`.
- `pnpm-lock.yaml`: versões resolvidas das dependências JavaScript; mantenha-o sincronizado ao alterar dependências pelo pnpm.
- `README.md`: requisitos e comandos principais do workspace.

### Frontend (`apps/web`)

- `src/main.jsx`: ponto de entrada; monta `App` no elemento `#root` dentro de `StrictMode` e carrega os estilos globais.
- `src/App.jsx`: componente funcional `App`; atualmente demonstra o template Vite/React e um contador local com `useState`.
- `src/index.css`: estilos globais, variáveis de tema, tipografia e layout raiz.
- `src/App.css`: estilos da interface do componente principal e regras responsivas.
- `src/assets/`: imagens e logos importados pelo frontend.
- `public/`: arquivos estáticos servidos diretamente, como favicon e ícones SVG.
- `index.html`: documento base que fornece `#root` e carrega `src/main.jsx`.
- `vite.config.js`: configura o plugin React do Vite.
- `.oxlintrc.json`: regras de lint do frontend.

Não há páginas, componentes reutilizáveis, chamadas à API ou testes de frontend implementados atualmente.

### Backend (`apps/api`)

- `src/main/java/com/codeconnect/api/ApiApplication.java`: classe de entrada anotada com `@SpringBootApplication`; inicia a aplicação Spring.
- `src/main/resources/application.properties`: define somente `spring.application.name=api`.
- `src/test/java/com/codeconnect/api/ApiApplicationTests.java`: teste `contextLoads`, que verifica se o contexto Spring é carregado.
- `pom.xml`: configura Spring Boot, Java 25, dependências MVC e de teste, e o plugin Maven do Spring Boot.
- `mvnw` / `mvnw.cmd`: wrappers Maven para Unix e Windows, respectivamente.

Não existem controllers, endpoints HTTP explícitos, serviços, repositórios ou entidades no código atual. O starter MVC disponibiliza a infraestrutura web do Spring, mas isso não significa que já existam rotas de negócio.

## Banco de dados e configuração

Não há banco de dados configurado ou utilizado atualmente. Não foram encontrados propriedades `spring.datasource`, credenciais, dependências de driver/ORM, entidades ou scripts de migração. Não invente uma configuração de banco nem adicione credenciais; se um requisito futuro introduzir persistência, confirme primeiro a tecnologia e o contrato de configuração apropriados.

O único valor de configuração da API é `spring.application.name=api`. A raiz ignora arquivos `.env*`, com exceção de `.env.example`; nunca inclua segredos em código ou em arquivos versionados.

## Como executar, testar e validar

Execute os comandos da raiz após instalar as dependências do workspace com `pnpm install`.

| Objetivo | Comando |
| --- | --- |
| Iniciar o frontend (`pnpm dev` é o mesmo atalho) | `pnpm dev:web` |
| Compilar o frontend | `pnpm build:web` |
| Executar Oxlint no frontend | `pnpm lint:web` |
| Iniciar a API (script da raiz requer Maven disponível no `PATH`) | `pnpm dev:api` |
| Executar testes da API (script da raiz requer Maven disponível no `PATH`) | `pnpm test:api` |
| Verificar/empacotar a API | `pnpm build:api` |
| Compilar os dois aplicativos | `pnpm build` |

No Windows, se Maven não estiver no `PATH`, use o wrapper incluído a partir da raiz:

```powershell
.\apps\api\mvnw.cmd -f apps\api\pom.xml spring-boot:run
.\apps\api\mvnw.cmd -f apps\api\pom.xml test
.\apps\api\mvnw.cmd -f apps\api\pom.xml verify
```

A API requer Java 25, conforme `pom.xml` e `README.md`. O frontend não possui script nem dependência de testes automatizados; toda criação ou alteração de componente exige testes do uso essencial, então configure uma infraestrutura de testes adequada antes ou junto dessas mudanças. Valide alterações do frontend com lint e build. Para alterações de backend, execute pelo menos `pnpm test:api`; use `pnpm build` para validar ambos os aplicativos quando apropriado.

## Convenções e orientações para futuras tarefas

- Preserve a separação entre `apps/web` e `apps/api`; coloque novas dependências no manifesto do aplicativo correspondente, não na raiz sem necessidade compartilhada.
- No frontend, siga o estilo existente: JavaScript ES modules, arquivos JSX, componentes funcionais, hooks do React, imports no início do arquivo, aspas simples e ausência de ponto e vírgula. Mantenha estilos junto dos arquivos CSS existentes e siga as regras React do Oxlint.
- Para novas interfaces, organize os componentes segundo Atomic Design (átomos, moléculas, organismos, templates e páginas), agrupando-os por responsabilidade e evitando criar abstrações sem necessidade concreta. Use Tailwind CSS para estilização; a dependência e a configuração ainda não existem, portanto introduza-as no aplicativo web quando a implementação exigir e mantenha-as alinhadas à versão do Vite.
- Todo componente de frontend criado ou alterado deve ter testes que cubram seu uso essencial observável, incluindo os principais estados ou interações pertinentes. Como ainda não há infraestrutura de testes no frontend, estabeleça uma ferramenta e configuração de testes apropriadas antes ou junto da primeira implementação de componentes testados; teste comportamento e não detalhes internos.
- No backend, use o pacote base `com.codeconnect.api`, nomes de classes Java em `PascalCase`, estrutura convencional `src/main` e `src/test`, e os padrões Spring/Maven já adotados. Não crie camadas artificiais; introduza controller, serviço, repositório ou modelo quando houver responsabilidade concreta e mantenha cada uma coesa.
- Não declare nem documente endpoints até que controllers/mapeamentos sejam implementados. Quando forem adicionados, siga os princípios REST: modele URLs em torno de recursos e use substantivos; aplique os métodos HTTP conforme sua semântica, retorne códigos de status apropriados e representações consistentes, mantenha as requisições sem estado e respeite idempotência e cache quando aplicáveis. Valide entradas, comunique erros de forma consistente e cubra os contratos HTTP com testes; evite endpoints que expressem ações/verbos quando a semântica de um recurso e método HTTP for suficiente. Mantenha frontend e API alinhados por contratos explícitos.
- Não assuma banco de dados, autenticação, variáveis de ambiente obrigatórias ou integração entre os aplicativos: nenhum desses elementos está configurado atualmente.
- Evite editar artefatos gerados (`apps/api/target`, `apps/web/dist`) ou dependências instaladas (`node_modules`). Ao adicionar dependências, atualize manifests e lockfiles pelos gerenciadores do projeto.
- Antes de concluir mudanças funcionais, rode a validação proporcional ao escopo: lint/build do frontend e testes/build Maven da API. Não altere testes para ocultar falhas.
- Use Conventional Commits para alterações do frontend e do backend, com mensagens no formato `<type>(<scope>): <description>` quando o escopo ajudar a identificar o aplicativo (por exemplo, `feat(web): ...` ou `fix(api): ...`). Escolha tipos convencionais como `feat`, `fix`, `docs`, `refactor`, `test`, `build` e `chore`, descreva a mudança de forma concisa e não misture alterações independentes em um único commit.