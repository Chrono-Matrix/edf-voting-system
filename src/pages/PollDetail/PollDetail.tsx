import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePollStore } from '../../stores/pollStore';
import { useAuthStore } from '../../stores/authStore';
import { usePollSocket } from '../../hooks/usePollSocket';
import api from '../../services/api';
import { Modal, message } from 'antd';
import { Clock, Users, Share2, ArrowLeft } from 'lucide-react';

export default function PollDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentPoll, setCurrentPoll } = usePollStore();
  const user = useAuthStore((s) => s.user);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);

  usePollSocket(id);

  useEffect(() => {
    if (id) fetchPoll();
  }, [id]);

  const fetchPoll = async () => {
    try {
      const res = await api.get(`/polls/${id}`);
      setCurrentPoll(res.data);
    } catch (error) {
      console.error('Failed to fetch poll:', error);
    }
  };

  const handleVote = (optionId: string) => {
    if (currentPoll?.hasVoted) return;
    setSelectedOption(optionId);
    setModalVisible(true);
  };

  const confirmVote = async () => {
    if (!selectedOption || !id) return;

    setVoting(true);
    try {
      await api.post(`/polls/${id}/vote`, { optionId: selectedOption });
      message.success('投票成功！');
      setModalVisible(false);
      fetchPoll();
    } catch (error: any) {
      message.error(error.response?.data?.error || '投票失败');
    } finally {
      setVoting(false);
    }
  };

  const getCountdown = (endTime: string) => {
    const now = new Date().getTime();
    const end = new Date(endTime).getTime();
    const diff = end - now;

    if (diff <= 0) return '已截止';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    return `剩余 ${days}天 ${hours}小时`;
  };

  if (!currentPoll) {
    return <div className="text-center py-20 text-starlight/40">加载中...</div>;
  }

  const maxVotes = Math.max(...currentPoll.options.map((o) => o.votes), 1);

  return (
    <div className="max-w-4xl mx-auto">
      {/* 返回按钮 */}
      <button
        onClick={() => navigate('/polls')}
        className="flex items-center gap-2 text-starlight/60 hover:text-neon-cyan transition-colors mb-6 font-rajdhani"
      >
        <ArrowLeft size={18} />
        返回列表
      </button>

      {/* 投票信息 */}
      <div className="glass-card p-8 mb-6 fade-in">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h2 className="font-orbitron text-2xl font-bold text-glow mb-3">{currentPoll.title}</h2>
            <p className="text-starlight/60 font-rajdhani">{currentPoll.description}</p>
          </div>
          <span className={`px-4 py-1 rounded-full text-sm font-semibold border ${
            currentPoll.status === 'active' ? 'status-active' :
            currentPoll.status === 'ended' ? 'status-ended' : 'status-upcoming'
          }`}>
            {currentPoll.status === 'active' ? '进行中' : currentPoll.status === 'ended' ? '已结束' : '待开始'}
          </span>
        </div>

        {currentPoll.status === 'active' && (
          <div className="flex items-center gap-2 text-sm text-crisis-orange font-jetbrains">
            <Clock size={14} />
            {getCountdown(currentPoll.endTime)}
          </div>
        )}
      </div>

      {/* 投票结果图表 */}
      <div className="glass-card p-8 mb-6 fade-in stagger-2">
        <h3 className="font-orbitron text-lg font-bold mb-6 text-glow">实时结果</h3>

        <div className="space-y-4">
          {currentPoll.options.map((option) => {
            const percentage = currentPoll.totalVotes > 0
              ? (option.votes / currentPoll.totalVotes) * 100
              : 0;
            const isLeading = option.votes === maxVotes && option.votes > 0;

            return (
              <div key={option.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-rajdhani text-starlight flex items-center gap-2">
                    {option.text}
                    {isLeading && <span className="text-xs text-quantum-green">★ 领先</span>}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="font-jetbrains text-sm text-starlight/60">{option.votes} 票</span>
                    <span className="font-jetbrains text-sm text-neon-cyan font-bold">{percentage.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="h-8 bg-deep-space/50 rounded-lg overflow-hidden border border-stellar-gray/30">
                  <div
                    className="h-full bg-gradient-to-r from-neon-cyan/40 to-neon-cyan/20 border-r-2 border-neon-cyan progress-bar flex items-center justify-end pr-3"
                    style={{ width: `${percentage}%` }}
                  >
                    {percentage > 10 && (
                      <span className="font-jetbrains text-xs text-neon-cyan">{percentage.toFixed(1)}%</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 投票选项 */}
      {currentPoll.status === 'active' && !currentPoll.hasVoted && user?.role === 'voter' && (
        <div className="glass-card p-8 mb-6 fade-in stagger-3">
          <h3 className="font-orbitron text-lg font-bold mb-6 text-glow">选择您的决策</h3>
          <div className="space-y-3">
            {currentPoll.options.map((option) => (
              <button
                key={option.id}
                onClick={() => handleVote(option.id)}
                className="w-full p-4 rounded-lg bg-deep-space/50 border border-stellar-gray hover:border-neon-cyan/50 hover:bg-neon-cyan/5 transition-all text-left font-rajdhani flex items-center justify-between group"
              >
                <span className="text-starlight group-hover:text-neon-cyan transition-colors">{option.text}</span>
                <span className="btn-neon text-xs px-4 py-1">投票</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {currentPoll.hasVoted && (
        <div className="glass-card p-6 mb-6 fade-in stagger-3 border-quantum-green/30">
          <div className="flex items-center gap-2 text-quantum-green font-rajdhani">
            <span className="text-lg">✓</span>
            <span className="font-semibold">您已完成投票</span>
          </div>
        </div>
      )}

      {/* 底部信息 */}
      <div className="glass-card p-6 fade-in stagger-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-starlight/60">
              <Users size={18} />
              <span className="font-rajdhani">{currentPoll.totalVotes} 人参与</span>
            </div>
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              message.success('链接已复制');
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-stellar-gray hover:border-neon-cyan/40 transition-all text-starlight/60 hover:text-neon-cyan font-rajdhani"
          >
            <Share2 size={16} />
            分享链接
          </button>
        </div>
      </div>

      {/* 确认弹窗 */}
      <Modal
        title={<span className="font-orbitron text-neon-cyan">确认投票</span>}
        open={modalVisible}
        onOk={confirmVote}
        onCancel={() => setModalVisible(false)}
        confirmLoading={voting}
        okText="确认投票"
        cancelText="取消"
        okButtonProps={{ className: 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan' }}
      >
        <p className="font-rajdhani text-starlight/80">
          您确定要投给这个选项吗？投票后不可更改。
        </p>
      </Modal>
    </div>
  );
}
