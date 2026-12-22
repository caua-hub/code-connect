export const loginConfig = {
  title: 'Login',
  description: 'Boas-vindas! Faça seu login.',
  banner: {
    imageSrc:
      '/Imagens%20Gerais/PhotoReal_a_black_woman_in_a_desk_typing_in_a_computer_wide_an_1.jpg',
    imageAlt: 'Desenvolvedora trabalhando em seu computador',
    logoSrc: '/Logo/Logo_Large.png',
    logoAlt: 'Code Connect',
  },
  formLabel: 'Acessar Code Connect',
  fields: [
    {
      id: 'login-username',
      name: 'username',
      label: 'Email ou usuário',
      type: 'text',
      autoComplete: 'username',
      placeholder: 'Digite seu email ou usuário',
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
  registerPrompt: {
    message: 'Ainda não tem conta?',
    actionLabel: 'Crie seu cadastro!',
  },
}