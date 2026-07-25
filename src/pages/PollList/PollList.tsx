import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePollStore } from '../../stores/pollStore';
import api from '../../services/api';
import { Clock, Users, TrendingUp } from 'lucide-react';

export default function PollList() {
  const { polls, filter, setPolls, setFilter, loading, setLoading } = usePollStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPolls();
    const interval = setInterval(fetchPolls, 30000);
    return () => clearInterval(interval);
  }, [filter]);

  const fetchPolls = async () => {
    setLoading(true);
    try {
      const res = await api.get('/polls', { params: { status: filter !== 'all' ? filter : undefined } });
      setPolls(res.data);
    } catch (error) {
      console.error('Failed to fetch polls:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return '进行中';
      case 'ended': return '已结束';
      case 'upcoming': return '待开始';
      default: return status;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'active': return 'status-active';
      case 'ended': return 'status-ended';
      case 'upcoming': return 'status-upcoming';
      default: return '';
    }
  };

  const getCountdown = (endTime: string) => {
    const now = new Date().getTime();
    const end = new Date(endTime).getTime();
    const diff = end - now;

    if (diff <= 0) return '已截止';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}天 ${hours}小时`;
    if (hours > 0) return `${hours}小时 ${minutes}分钟`;
    return `${minutes}分钟`;
  };

  const tabs = [
    { key: 'all', label: '全部' },
    { key: 'active', label: '进行中' },
    { key: 'upcoming', label: '待开始' },
    { key: 'ended', label: '已结束' },
  ];

  return (
    <div>
      {/* 页面标题 */}
      <div className="mb-8 fade-in">
        <h2 className="font-orbitron text-2xl font-bold text-glow mb-2">投票列表</h2>
        <p className="text-starlight/50 font-rajdhani">选择您的决策，影响深空防御的未来</p>
      </div>

      {/* 筛选标签 */}
      <div className="flex gap-2 mb-6 fade-in stagger-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as any)}
            className={`px-6 py-2 rounded-lg font-rajdhani font-semibold transition-all ${
              filter === tab.key
                ? 'bg-neon-cyan/20 border border-neon-cyan text-neon-cyan shadow-lg shadow-neon-cyan/20'
                : 'bg-stellar-gray/30 border border-stellar-gray text-starlight/60 hover:border-neon-cyan/30'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 投票卡片列表 */}
      {loading ? (
        <div className="text-center py-20 text-starlight/40 font-rajdhani">加载中...</div>
      ) : polls.length === 0 ? (
        <div className="text-center py-20 text-starlight/40 font-rajdhani">暂无投票</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {polls.map((poll, index) => (
            <div
              key={poll.id}
              onClick={() => navigate(`/polls/${poll.id}`)}
              className={`glass-card p-6 cursor-pointer fade-in stagger-${Math.min(index + 1, 5)}`}
            >
              {/* 状态标签 */}
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusClass(poll.status)}`}>
                  {getStatusLabel(poll.status)}
                </span>
                {poll.status === 'active' && (
                  <div className="flex items-center gap-1 text-xs text-starlight/50">
                    <Clock size={12} />
                    <span className="font-jetbrains">{getCountdown(poll.endTime)}</span>
                  </div>
                )}
              </div>

              {/* 标题 */}
              <h3 className="font-orbitron text-lg font-bold mb-2 text-starlight line-clamp-2">
                {poll.title}
              </h3>

              {/* 描述 */}
              <p className="text-sm text-starlight/50 mb-4 line-clamp-2 font-rajdhani">
                {poll.description}
              </p>

              {/* 统计信息 */}
              <div className="flex items-center justify-between pt-4 border-t border-stellar-gray/30">
                <div className="flex items-center gap-1 text-sm text-starlight/60">
                  <Users size={14} />
                  <span className="font-jetbrains">{poll.totalVotes}</span>
                  <span className="text-xs">人参与</span>
                </div>
                {poll.topOption && (
                  <div className="flex items-center gap-1 text-sm text-neon-cyan">
                    <TrendingUp size={14} />
                    <span className="text-xs font-rajdhani">领先: {poll.topOption}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
