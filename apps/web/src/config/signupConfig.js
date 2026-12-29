export const signupConfig = {
  title: 'Cadastro',
  description: 'Olá! Preencha seus dados.',
  banner: {
    imageSrc: '/Imagens%20Gerais/signup-banner.png',
    imageAlt: 'Desenvolvedora em um ambiente tecnológico',
    imageWidth: 814,
    imageHeight: 1366,
    imageSources: [
      {
        media: '(min-width: 64rem)',
        srcSet:
          '/Imagens%20Gerais/signup-banner-320.webp 320w, /Imagens%20Gerais/signup-banner-407.webp 407w, /Imagens%20Gerais/signup-banner-640.webp 640w, /Imagens%20Gerais/signup-banner-814.webp 814w',
        sizes:
          '(min-width: 85.375rem) 407px, (min-width: 64rem) calc((996px - 13.2vw) / 2), 100vw',
      },
      {
        srcSet:
          '/Imagens%20Gerais/signup-banner-320.webp 320w, /Imagens%20Gerais/signup-banner-407.webp 407w, /Imagens%20Gerais/signup-banner-640.webp 640w, /Imagens%20Gerais/signup-banner-814.webp 814w',
        sizes: '100vw',
      },
    ],
  },
  formLabel: 'Criar uma conta no Code Connect',
  fields: [
    {
      id: 'signup-name',
      name: 'name',
      label: 'Nome',
      type: 'text',
      autoComplete: 'name',
      placeholder: 'Digite seu nome completo',
      required: true,
    },
    {
      id: 'signup-email',
      name: 'email',
      label: 'Email',
      type: 'email',
      autoComplete: 'email',
      placeholder: 'Digite seu email',
      required: true,
    },
    {
      id: 'signup-password',
      name: 'password',
      label: 'Senha',
      type: 'password',
      autoComplete: 'new-password',
      placeholder: 'Digite sua senha',
      required: true,
    },
  ],
  submitLabel: 'Cadastrar',
  socialLogin: {
    label: 'ou entre com outras contas',
    providers: [
      { name: 'Github', iconSrc: '/Ícones/PNG/Github.png' },
      { name: 'Gmail', iconSrc: '/Ícones/PNG/Google.png' },
    ],
  },
  footerPrompt: {
    message: 'Já tem conta?',
    actionLabel: 'Faça seu login!',
    actionHref: '/login',
  },
}