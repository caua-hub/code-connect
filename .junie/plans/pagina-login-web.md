---
sessionId: session-261221-161441-22jx
---

# Requirements

### Objetivo
Implementar a página de login do Code Connect conforme `apps/web/public/Login.png`, substituindo a tela demonstrativa atual e preparando uma estrutura reutilizável para uma futura página de cadastro.

### Escopo e critérios de aceite
- Reproduzir a composição visual de duas áreas: banner/identidade visual e painel de login, com adaptação responsiva.
- Exibir campos de email ou usuário e senha, opção “Lembrar-me”, recuperação de senha, ação de login, opções sociais Github/Google e chamada para cadastro.
- Usar Atomic Design e Tailwind CSS; cobrir o uso essencial de cada componente criado com testes.
- Deixar banner, textos e campos parametrizáveis para que outra configuração possa compor futuramente o cadastro. Não implementar a página de cadastro nesta tarefa.
- Manter a entrega no frontend: não existe API de autenticação nem integração OAuth; botões/links sociais e envio não devem sugerir autenticação funcional.

# Technical Design

### Implementação atual
`apps/web/src/App.jsx` e `App.css` ainda contêm o template inicial do Vite/React. `main.jsx` carrega `index.css`; `vite.config.js` configura apenas o plugin React. `apps/web/package.json` não declara Tailwind ou testes de frontend, e a raiz não tem comando `test:web`. A API Spring em `apps/api` não possui endpoints de autenticação.

A referência visual está em `apps/web/public/Login.png`. Os logos sociais existem em `apps/web/public/Ícones/PNG/Github.png` e `Google.png`; há também assets de marca em `apps/web/public/Logo/Logo_Large.png` e uma imagem de pessoa trabalhando em `apps/web/public/Imagens Gerais/PhotoReal_a_black_woman_in_a_desk_typing_in_a_computer_wide_an_1.jpg`.

### Decisões e fluxo
Usar uma página de autenticação configurada por dados, conforme alinhado: `AuthPage` recebe dados de conteúdo, banner e campos, e os compõe em um layout comum. A entrega cria apenas a configuração de login; uma configuração futura poderá alimentar o mesmo fluxo com o banner e os campos de cadastro.

```mermaid
graph LR
LoginConfig --> AuthPage
RegisterConfig --> AuthPage
AuthPage --> AuthLayout
AuthPage --> AuthForm
AuthLayout --> Banner
AuthForm --> AtomicFields
AuthPage --> SocialLogin
SocialLogin --> ProviderIcons
```

Organizar a composição em átomos, moléculas, organismos, template e página; manter estado e interações locais aos controles/formulário. Configurar Tailwind pelo plugin Vite compatível com o projeto, sem substituir React/Vite. Criar testes com Vitest, React Testing Library, `user-event` e `jsdom`; testar comportamento observável, não detalhes internos.

A tela não chamará API nem provedores OAuth. O layout deve ser acessível (rótulos associados, tipos/autocomplete adequados, foco visível e texto alternativo) e manter o painel utilizável em telas estreitas.

### Estrutura de arquivos
- Modificar `apps/web/src/App.jsx` para renderizar a página configurada; substituir os estilos de template em `apps/web/src/App.css` e `apps/web/src/index.css` pelo layout e estilos globais/Tailwind.
- Criar `apps/web/src/config/loginConfig.js` e `apps/web/src/pages/AuthPage.jsx`.
- Criar componentes Atomic Design em `apps/web/src/components/atoms/`, `molecules/`, `organisms/` e `templates/`, com testes adjacentes para cada componente criado.
- Criar os testes de configuração/integração da página e `apps/web/src/test/setup.js`; configurar Vitest em `apps/web/vite.config.js`.
- Atualizar `apps/web/package.json` com dependências/scripts Tailwind e testes, e a raiz `package.json` com o atalho `test:web`.

### Riscos e limites
A captura de referência não é um asset de banner isolado; usar a imagem local disponível como banner e tratamento visual para aproximar o mockup, sem usar o screenshot inteiro como imagem da página. Como não há roteador, backend de autenticação ou OAuth, a interface não implementará sessão, persistência de credenciais, recuperação real de senha ou login de terceiros.

# Testing

### Validação
- Adicionar testes para o uso essencial de cada componente novo: rótulos e campos, alternância do checkbox, interação do formulário, conteúdo dos botões sociais e composição da página.
- Verificar a tela configurada com campos de login e confirmação de que o layout aceita configurações diferentes sem criar ou implementar a tela de cadastro.
- Executar testes Vitest, Oxlint e build do frontend (`pnpm test:web`, `pnpm lint:web`, `pnpm build:web`).
- Cobrir validação nativa dos campos obrigatórios e confirmar que os controles visuais não fazem chamadas a API/OAuth inexistentes.

# Delivery Steps

### ✓ Step 1: Preparar Tailwind, testes e componentes atômicos
O frontend passa a ter Tailwind e uma infraestrutura de testes funcionando, com os componentes atômicos básicos cobertos por testes.

- Adicionar `tailwindcss` e `@tailwindcss/vite` ao `apps/web/package.json` e configurar o plugin em `apps/web/vite.config.js`, preservando o plugin React.
- Adicionar Vitest, React Testing Library, `user-event` e `jsdom`; criar `apps/web/src/test/setup.js` e scripts de teste no aplicativo e `test:web` na raiz.
- Integrar Tailwind e estilos globais em `apps/web/src/index.css`.
- Criar os átomos necessários ao formulário e seus testes de comportamento acessível.

### ✓ Step 2: Criar layout configurável e composição de autenticação
O template visual e o formulário de autenticação são reutilizáveis por configuração, com testes cobrindo cada componente criado.

- Criar moléculas para campos rotulados, linha de lembrar/recuperar senha e botões sociais, reutilizando os átomos.
- Criar organismos para formulário e opções sociais, aceitando conteúdo/campos configuráveis sem lógica de autenticação de backend.
- Criar o template de autenticação com painel visual e área de conteúdo, usando assets de banner e marca disponíveis e comportamento responsivo.
- Escrever testes essenciais para cada molécula, organismo e template, incluindo acessibilidade e interação básica.

### ✓ Step 3: Compor a página de login e validar a entrega
`App` exibe a página de login conforme `Login.png`, com os assets sociais indicados e sem prometer autenticação real.

- Criar `loginConfig.js` com título, textos, campos email/usuário e senha, lembrar-me, recuperação, rótulo de envio, login social Github/Google e chamada futura ao cadastro.
- Criar e testar `AuthPage` a partir da configuração, e substituir o conteúdo demonstrativo de `apps/web/src/App.jsx` e estilos associados.
- Aplicar os logos `Github.png` e `Google.png`, garantindo nomes acessíveis e links/ações sem integração OAuth ou backend.
- Executar `pnpm test:web`, `pnpm lint:web` e `pnpm build:web`; ajustar falhas mantendo teste essencial para cada componente.