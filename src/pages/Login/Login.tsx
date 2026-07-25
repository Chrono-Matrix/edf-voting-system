import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import api from '../../services/api';
import { AlertTriangle, Shield } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      setAuth(res.data.token, res.data.user);
      navigate('/polls');
    } catch (err: any) {
      setError(err.response?.data?.error || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center grid-bg relative">
      <div className="scan-line" />

      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-neon-cyan/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-crisis-orange/5 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-neon-cyan/20 to-quantum-green/10 border border-neon-cyan/30 mb-4 animate-pulse-glow">
            <Shield className="text-neon-cyan" size={40} />
          </div>
          <h1 className="font-orbitron text-3xl font-bold text-glow">E.D.F. 深空危机</h1>
          <p className="text-starlight/50 mt-2 font-rajdhani">公众决策投票系统 · 身份认证</p>
        </div>

        {/* 登录表单 */}
        <div className="glass-card p-8 fade-in stagger-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-crisis-orange/10 border border-crisis-orange/30 text-crisis-orange text-sm">
                <AlertTriangle size={16} />
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm text-starlight/60 mb-2 font-rajdhani">邮箱地址</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-deep-space/50 border border-stellar-gray focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-cyan/20 transition-all text-starlight font-rajdhani"
                placeholder="operator@edf.space"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-starlight/60 mb-2 font-rajdhani">密码</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-deep-space/50 border border-stellar-gray focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-cyan/20 transition-all text-starlight font-rajdhani"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-neon py-3 text-lg"
            >
              {loading ? '认证中...' : '进入系统'}
            </button>
          </form>

          {/* 演示账号 */}
          <div className="mt-6 pt-6 border-t border-stellar-gray/30">
            <p className="text-xs text-starlight/40 mb-3 font-rajdhani">演示账号：</p>
            <div className="space-y-2 text-xs font-jetbrains">
              <div className="flex justify-between text-starlight/50">
                <span>管理员:</span>
                <span className="text-neon-cyan">admin@edf.space / admin123</span>
              </div>
              <div className="flex justify-between text-starlight/50">
                <span>操作员:</span>
                <span className="text-neon-cyan">voter@edf.space / voter123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
