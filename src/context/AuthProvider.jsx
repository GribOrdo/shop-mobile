// src/context/AuthProvider.jsx
import { useEffect, useState } from 'react'
import * as api from '../api.js'
import { clearTokens, loadTokens, saveTokens } from '../storage/tokens.js'
import { AuthContext } from './AuthContext.js'

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // В браузере токен читался синхронно из localStorage.
  // Здесь хранилище асинхронное, поэтому всегда начинаем с проверки.
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    api.setUnauthorizedHandler(() => setUser(null))
    return () => api.setUnauthorizedHandler(() => {})
  }, [])

  useEffect(() => {
    let ignore = false

    async function restoreSession() {
      try {
        if (await loadTokens()) {
          const me = await api.fetchMe()
          if (!ignore) {
            setUser(me)
          }
        }
      } catch (error) {
        if (error.status === 401 || error.status === 403) await clearTokens()
      } finally {
        if (!ignore) {
          setStatus('ready')
        }
      }
    }

    restoreSession()
    return () => {
      ignore = true
    }
  }, [])

  async function login(username, password) {
    const tokens = await api.login(username, password)
    await saveTokens(tokens)
    try { setUser(await api.fetchMe()) }
    catch (error) { await clearTokens(); throw error }
  }

  async function register(data) {
    await api.register(data)
    await login(data.username, data.password)
  }

  async function logout() {
    await clearTokens()
    setUser(null)
  }

  async function updateProfile(body) {
    setUser(await api.updateProfile(body))
  }
  const value = { user, status, login, register, logout, updateProfile }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
