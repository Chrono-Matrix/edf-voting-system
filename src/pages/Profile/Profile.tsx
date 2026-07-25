import { useAuthStore } from '../../stores/authStore';
import { Shield, Mail, Calendar } from 'lucide-react';

export default function Profile() {
  const user = useAuthStore((s) => s.user);

  if (!user) return null;

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return '管理员';
      case 'voter': return '操作员';
      case 'viewer': return '只读访客';
      default: return role;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass-card p-8 fade-in">
        <div className="flex items-center gap-6 mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-neon-cyan/20 to-quantum-green/10 border border-neon-cyan/30 flex items-center justify-center">
            <span className="font-orbitron text-2xl text-neon-cyan font-bold">
              {user.username.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="font-orbitron text-2xl font-bold text-glow">{user.username}</h2>
            <p className="text-starlight/50 font-rajdhani">{getRoleLabel(user.role)}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-lg bg-deep-space/30 border border-stellar-gray/30">
            <Mail size={18} className="text-neon-cyan" />
            <div>
              <p className="text-xs text-starlight/40 font-rajdhani">邮箱</p>
              <p className="text-starlight font-jetbrains">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-lg bg-deep-space/30 border border-stellar-gray/30">
            <Shield size={18} className="text-quantum-green" />
            <div>
              <p className="text-xs text-starlight/40 font-rajdhani">角色权限</p>
              <p className="text-starlight font-rajdhani">{getRoleLabel(user.role)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-lg bg-deep-space/30 border border-stellar-gray/30">
            <Calendar size={18} className="text-crisis-orange" />
            <div>
              <p className="text-xs text-starlight/40 font-rajdhani">加入时间</p>
              <p className="text-starlight font-jetbrains">2024-01-01</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
