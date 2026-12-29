---
sessionId: session-261226-014811-161r
---

# Requisitos

### Objetivo
Melhorar os achados de baixa pontuação do Lighthouse nas páginas de login e cadastro, usando medições do build de produção e preservando a interface e os fluxos atuais.

### Escopo
- Reduzir o custo de transferência e o atraso de carregamento do banner, principal oportunidade de LCP e economia de imagem no relatório.
- Corrigir idioma, título, meta description e resposta de `robots.txt`, hoje ausente e substituído pelo HTML da SPA.
- Publicar um `llms.txt` conciso e verdadeiro com links para as rotas públicas existentes.
- Não criar entrada ARD fictícia: o projeto não oferece atualmente ferramentas ou serviços para agentes; tratar a falha desse audit como não aplicável até existir um recurso real a anunciar.
- Não alterar autenticação, navegação, API, backend ou arquitetura para SSR.

### Critérios de aceite
- As imagens principais das duas páginas têm variantes otimizadas e responsivas, são solicitadas com prioridade alta e não provocam deslocamento de layout.
- O documento informa `pt-BR`, tem título e descrição pertinentes; `/robots.txt` e `/llms.txt` retornam conteúdo estático próprio em vez do fallback da SPA.
- Testes, lint e build web passam; as métricas de Lighthouse são comparadas no preview de produção, não no servidor Vite de desenvolvimento.

# Design técnico

### Implementação atual
`apps/web/src/App.jsx` escolhe `loginConfig` ou `signupConfig` por `window.location.pathname`, mas ambas as rotas recebem o mesmo `apps/web/index.html`. Esse HTML está com `lang="en"`, título `appsweb` e sem meta description. `apps/web/src/components/templates/AuthLayout.jsx` renderiza o banner por um `<img>` simples; `loginConfig.js` e `signupConfig.js` fornecem caminhos distintos para os banners. O relatório atribui ao banner de login cerca de 474 KB e aponta que ele é maior que o necessário para o recorte exibido; o logo também está acima da resolução de exibição.

O relatório foi coletado em `localhost:5173` com Vite em desenvolvimento: os 3,13 MB de `react-dom_client.js`, `@vite/client` e `@react-refresh` não representam os assets minificados de produção. `apps/web/package.json` já disponibiliza `build`, `preview`, `test` e `lint`, e Vitest/Testing Library estão configurados. Não há `robots.txt`, `llms.txt` ou `/.well-known/ard.json` em `apps/web/public`, então o fallback da SPA responde HTML nesses caminhos.

### Decisões técnicas
- Estabelecer baseline e comparar resultados com `pnpm --filter @code-connect/web build` e `preview`; não tratar a transferência de módulos HMR/desenvolvimento como tamanho de bundle publicado.
- Otimizar os banners de login e cadastro em formatos modernos e variantes dimensionadas, mantendo fallback e aparência equivalentes. Estender a configuração dos banners e `AuthLayout` para `<picture>`/`srcSet`, dimensões explícitas e `fetchPriority="high"`; não inserir preload fixo no HTML compartilhado, pois ele seria incorreto para uma das rotas.
- Corrigir o shell compartilhado em `index.html` com locale `pt-BR`, título e descrição aplicáveis a ambas as páginas. Adicionar `robots.txt` sintaticamente válido e `llms.txt` que descreva apenas a aplicação e ligue para `/login` e `/cadastro`.
- Manter ARD fora do escopo de implementação: um manifesto sem recurso agentic real inflaria artificialmente a nota sem descrever uma capacidade disponível. O Lighthouse reporta o arquivo como inválido porque recebe o fallback HTML; a decisão é não publicar um catálogo vazio ou inventado.
- Como a imagem é introduzida no DOM após a inicialização React, `fetchPriority` melhora a priorização mas não torna a requisição descobrível no HTML inicial; não prometer correção completa do audit de discovery sem mudança arquitetural. Evitar preload global que baixa a imagem errada.

### Arquivos e componentes
- Modificar `apps/web/index.html`, `apps/web/src/components/templates/AuthLayout.jsx`, `apps/web/src/config/loginConfig.js`, `apps/web/src/config/signupConfig.js` e os testes associados.
- Adicionar variantes otimizadas em `apps/web/public/Imagens Gerais/` e `apps/web/public/Logo/`, além de `apps/web/public/robots.txt` e `apps/web/public/llms.txt`.
- Não adicionar dependência de otimização, roteador ou serviço backend para este escopo.

# Validação

### Verificações automatizadas e de produção
- Atualizar `AuthLayout.test.jsx` para conferir fontes/fallbacks, prioridade alta, dimensões e texto alternativo sem acoplar o teste à implementação interna.
- Executar `pnpm --filter @code-connect/web test`, `pnpm --filter @code-connect/web lint` e `pnpm --filter @code-connect/web build`.
- Servir o artefato com `pnpm --filter @code-connect/web preview` e verificar `/`, `/cadastro`, `/robots.txt` e `/llms.txt`; confirmar que os dois arquivos de crawler não recebem o HTML da SPA.
- Rodar Lighthouse no preview para `/` e `/cadastro`, em janela limpa sem extensões, comparando LCP, tamanho/entrega da imagem, CLS, performance e SEO com o relatório atual. Usar LCP abaixo de 2,5 s como meta de otimização, não como garantia independente do ambiente; registrar que ARD permanece deliberadamente não atendido enquanto não houver recurso compatível.

# Delivery Steps

### ✓ Step 1: Reduzir o custo e priorizar os banners das telas de autenticação
Os banners de login e cadastro usam variantes menores e responsivas, com prioridade de carregamento explícita e sem mudança visual perceptível.
- Medir primeiro o build servido por `vite preview` para separar os custos de desenvolvimento do bundle publicado.
- Gerar variantes WebP/AVIF dimensionadas para os tamanhos efetivamente exibidos, preservando fallback original, recorte e qualidade; reduzir também a variante do logo se a resolução publicada exceder a exibição.
- Atualizar `loginConfig.js`, `signupConfig.js` e `AuthLayout.jsx` para expor/renderizar `srcSet` ou `<picture>`, `width`/`height` e `fetchPriority="high"` sem preload global incorreto entre rotas.
- Atualizar `AuthLayout.test.jsx` para validar as fontes, fallback, prioridade e dimensões; executar os testes, lint e build web.

### ✓ Step 2: Corrigir metadados, recursos de crawler e validar as rotas em produção
O shell publicado tem metadados em português e respostas estáticas válidas para `robots.txt` e `llms.txt`, verificadas nas duas rotas da SPA.
- Atualizar `apps/web/index.html` com `lang="pt-BR"`, título de marca e meta description adequados às telas de autenticação.
- Adicionar `apps/web/public/robots.txt` válido e `apps/web/public/llms.txt` com resumo factual e links para `/login` e `/cadastro`.
- Não adicionar `apps/web/public/.well-known/ard.json` enquanto não houver serviço, ferramenta ou capacidade agentic real e publicável.
- Executar testes, lint e build; validar via `vite preview` que os recursos estáticos respondem com conteúdo próprio e comparar Lighthouse em `/` e `/cadastro` usando configuração limpa e equivalente à medição de referência.