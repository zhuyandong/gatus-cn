import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FileCode, LogIn } from 'lucide-react'
import { login } from '../api/auth'
import { useAuthStore } from '../stores/authStore'

export function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const setUser = useAuthStore((s) => s.setUser)
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!username || !password) return
    setLoading(true)
    try {
      const data = await login(username, password)
      setUser({ username: data.username })
      navigate('/')
    } catch {
      toast.error('账号或密码错误')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm">
        <div className="card p-8">
          <div className="flex flex-col items-center mb-8">
            <FileCode className="h-12 w-12 text-brand-600 mb-3" />
            <h1 className="text-2xl font-bold text-gray-900">Gatus 配置后台</h1>
            <p className="text-sm text-gray-500 mt-1">登录后管理监控规则和通知配置</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="username">用户名</label>
              <input
                id="username"
                type="text"
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
              />
            </div>
            <div>
              <label className="label" htmlFor="password">密码</label>
              <input
                id="password"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              className="btn-primary w-full justify-center"
              disabled={loading}
            >
              <LogIn className="h-4 w-4" />
              {loading ? '登录中...' : '登录'}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">
          此后台拥有 Docker 管理权限，请勿在未启用 TLS 和访问控制的情况下暴露到公网。
        </p>
      </div>
    </div>
  )
}
