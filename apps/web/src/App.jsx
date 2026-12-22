import { loginConfig } from './config/loginConfig'
import AuthPage from './pages/AuthPage'
import './App.css'

function App() {
  return <AuthPage config={loginConfig} />
}

export default App
