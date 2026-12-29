---
sessionId: session-261228-182900-i2bz
---

# Requirements

### Objetivo
Fazer com que, em desenvolvimento local, o frontend envie chamadas da API diretamente para `http://localhost:8080` em vez de usar a origem do Vite (`http://localhost:5173`).

### Escopo
- Sem adicionar proxy ao `apps/web/vite.config.js`.
- Manter `VITE_API_BASE_URL` como configuração explícita capaz de substituir o destino padrão.
- Não alterar as portas nem as configurações de CORS do backend: a API usa o padrão do Spring Boot e já aceita a origem `http://localhost:5173`.

# Technical Design

### Implementação atual
`apps/web/src/config/apiConfig.js` lê `VITE_API_BASE_URL`, mas usa string vazia como padrão. `apps/web/src/services/authApi.js` concatena essa base aos caminhos de login, cadastro e perfil; por isso, sem configuração, os pedidos são enviados à origem do frontend. O teste `apps/web/src/services/authApi.test.js` atualmente verifica URLs relativas.

### Alteração proposta
Atualizar `apiConfig.js` para usar `http://localhost:8080` como padrão somente em desenvolvimento, preservando a precedência de `VITE_API_BASE_URL`. Em builds de produção, não introduzir esse fallback local; quando não houver variável explícita, conservar o uso de caminhos relativos. Manter `vite.config.js` sem proxy e não modificar a API.

# Testing

### Validação
Atualizar `apps/web/src/services/authApi.test.js` para verificar que os pedidos de autenticação usam `http://localhost:8080` no desenvolvimento e continuam montando os caminhos de login, cadastro e perfil corretamente. Executar `pnpm test:web`, `pnpm lint:web` e `pnpm build:web`.

# Delivery Steps

### ✓ Step 1: Direcionar a base da API no desenvolvimento local
Quando não houver configuração explícita, o frontend em desenvolvimento usa diretamente a API na porta 8080.
- Atualizar `apps/web/src/config/apiConfig.js` para preservar `VITE_API_BASE_URL` como sobrescrita e aplicar o fallback `http://localhost:8080` somente em desenvolvimento.
- Preservar chamadas relativas em builds de produção sem `VITE_API_BASE_URL`.
- Não adicionar proxy nem modificar configurações do backend.

### ✓ Step 2: Alinhar os testes às URLs diretas e validar o frontend
Os testes do serviço confirmam os destinos na porta 8080 e o frontend passa pelas validações existentes.
- Atualizar `apps/web/src/services/authApi.test.js` para verificar os destinos de login, cadastro e perfil conforme a configuração de desenvolvimento.
- Executar `pnpm test:web`, `pnpm lint:web` e `pnpm build:web`.