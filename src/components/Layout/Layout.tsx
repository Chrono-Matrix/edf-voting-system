import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { LogOut, User, PlusCircle } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen grid-bg">
      <div className="scan-line" />
      <header className="sticky top-0 z-50 border-b border-neon-cyan/20 bg-deep-space/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/polls" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-neon-cyan/30 to-quantum-green/20 border border-neon-cyan/40 flex items-center justify-center">
              <span className="font-orbitron text-neon-cyan font-bold text-sm">EDF</span>
            </div>
            <div>
              <h1 className="font-orbitron text-lg font-bold text-glow">深空危机</h1>
              <p className="text-xs text-starlight/50">公众决策投票系统</p>
            </div>
          </Link>

          <nav className="flex items-center gap-4">
            {user?.role === 'admin' && (
              <Link to="/polls/create" className="btn-neon flex items-center gap-2 text-sm">
                <PlusCircle size={16} />
                创建投票
              </Link>
            )}
            <Link to="/profile" className="flex items-center gap-2 px-4 py-2 rounded-lg border border-stellar-gray hover:border-neon-cyan/40 transition-all">
              <User size={16} className="text-neon-cyan" />
              <span className="text-sm">{user?.username}</span>
            </Link>
            <button onClick={handleLogout} className="p-2 rounded-lg border border-stellar-gray hover:border-crisis-orange/40 transition-all text-starlight/60 hover:text-crisis-orange">
              <LogOut size={18} />
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
