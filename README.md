# Code Connect

Workspace com dois aplicativos:

- `apps/web`: frontend React com Vite.
- `apps/api`: backend Java com Spring Boot e Maven.

## Comandos na raiz

Instale as dependências do workspace com `pnpm install` e use:

- `pnpm dev:web` inicia o frontend Vite (o atalho `pnpm dev` também inicia o frontend).
- `pnpm build:web` compila o frontend.
- `pnpm lint:web` executa o linter do frontend.
- `pnpm dev:api` inicia o backend Spring Boot.
- `pnpm test:api` executa os testes do backend.
- `pnpm build:api` verifica e empacota o backend.
- `pnpm build` compila os dois aplicativos.

O backend requer Java 25 e Maven; o frontend requer Node.js e pnpm.