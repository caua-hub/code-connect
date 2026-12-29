import { useCallback, useEffect, useState } from 'react'
import { getCurrentUser, login as loginRequest, register as registerRequest } from '../services/authApi'
import { AuthContext } from './AuthContext'

const ACCESS_TOKEN_KEY = 'code-connect.access-token'
const REQUEST_ERROR_MESSAGE = 'Não foi possível concluir a solicitação. Tente novamente.'

function readStoredToken() {
  return window.localStorage.getItem(ACCESS_TOKEN_KEY) || window.sessionStorage.getItem(ACCESS_TOKEN_KEY)
}

function clearStoredToken() {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY)
  window.sessionStorage.removeItem(ACCESS_TOKEN_KEY)
}

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(readStoredToken)
  const [profile, setProfile] = useState(null)
  const [isSessionLoading, setIsSessionLoading] = useState(Boolean(readStoredToken()))
  const [profileError, setProfileError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const refreshProfile = useCallback(async () => {
    if (!accessToken) {
      setProfile(null)
      setProfileError('')
      setIsSessionLoading(false)
      return
    }

    setIsSessionLoading(true)
    setProfileError('')

    try {
      setProfile(await getCurrentUser(accessToken))
    } catch (requestError) {
      setProfile(null)
      if (requestError?.status === 401) {
        clearStoredToken()
        setAccessToken(null)
      } else {
        setProfileError(requestError?.message || REQUEST_ERROR_MESSAGE)
      }
    } finally {
      setIsSessionLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    refreshProfile()
  }, [refreshProfile])

  async function runRequest(request) {
    setIsSubmitting(true)
    setError('')

    try {
      return await request()
    } catch (requestError) {
      setError(requestError?.message || REQUEST_ERROR_MESSAGE)
      throw requestError
    } finally {
      setIsSubmitting(false)
    }
  }

  async function login(credentials, rememberMe = false) {
    return runRequest(async () => {
      const tokenResponse = await loginRequest(credentials)
      clearStoredToken()
      const storage = rememberMe ? window.localStorage : window.sessionStorage
      storage.setItem(ACCESS_TOKEN_KEY, tokenResponse.accessToken)
      setProfile(null)
      setProfileError('')
      setIsSessionLoading(true)
      setAccessToken(tokenResponse.accessToken)
      return tokenResponse
    })
  }

  async function register(user) {
    return runRequest(() => registerRequest(user))
  }

  function logout() {
    clearStoredToken()
    setAccessToken(null)
    setProfile(null)
    setProfileError('')
    setIsSessionLoading(false)
  }

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        error,
        isSessionLoading,
        isSubmitting,
        login,
        logout,
        profile,
        profileError,
        refreshProfile,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}