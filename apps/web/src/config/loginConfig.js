export const loginConfig = {
  title: 'Login',
  description: 'Boas-vindas! Faça seu login.',
  banner: {
    imageSrc:
      '/Imagens%20Gerais/PhotoReal_a_black_woman_in_a_desk_typing_in_a_computer_wide_an_1.jpg',
    imageAlt: 'Desenvolvedora trabalhando em seu computador',
    imageWidth: 1152,
    imageHeight: 768,
    imageSources: [
      {
        media: '(min-width: 64rem)',
        srcSet:
          '/Imagens%20Gerais/login-banner-864.webp 864w, /Imagens%20Gerais/login-banner-1152.webp 1152w',
        sizes: '407px',
      },
      {
        srcSet:
          '/Imagens%20Gerais/login-banner-576.webp 576w, /Imagens%20Gerais/login-banner-864.webp 864w, /Imagens%20Gerais/login-banner-1152.webp 1152w',
        sizes: '100vw',
      },
    ],
    logoSrc: '/Logo/Logo_Large.png',
    logoAlt: 'Code Connect',
    logoWidth: 352,
    logoHeight: 111,
    logoSrcSet: '/Logo/logo-128.webp 128w, /Logo/logo-352.webp 352w',
    logoSizes: '(min-width: 64rem) 127px, 176px',
  },
  formLabel: 'Acessar Code Connect',
  fields: [
    {
      id: 'login-email',
      name: 'email',
      label: 'Email',
      type: 'email',
      autoComplete: 'email',
      placeholder: 'Digite seu email',
      required: true,
    },
    {
      id: 'login-password',
      name: 'password',
      label: 'Senha',
      type: 'password',
      autoComplete: 'current-password',
      placeholder: 'Digite sua senha',
      required: true,
    },
  ],
  rememberMe: {
    rememberId: 'remember-me',
    rememberLabel: 'Lembrar-me',
    recoveryLabel: 'Esqueci a senha',
  },
  submitLabel: 'Login',
  socialLogin: {
    label: 'ou entre com outras contas',
    providers: [
      { name: 'Github', iconSrc: '/Ícones/PNG/Github.png' },
      { name: 'Google', iconSrc: '/Ícones/PNG/Google.png' },
    ],
  },
  footerPrompt: {
    message: 'Ainda não tem conta?',
    actionLabel: 'Crie seu cadastro!',
    actionHref: '/cadastro',
  },
}