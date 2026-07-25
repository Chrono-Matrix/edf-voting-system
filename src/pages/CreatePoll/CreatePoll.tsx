import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import { message } from 'antd';

export default function CreatePoll() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [endTime, setEndTime] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [allowComments, setAllowComments] = useState(false);
  const [loading, setLoading] = useState(false);

  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-20">
        <h2 className="font-orbitron text-2xl text-crisis-orange mb-4">403</h2>
        <p className="text-starlight/60 font-rajdhani">需要管理员权限才能访问此页面</p>
      </div>
    );
  }

  const addOption = () => {
    if (options.length >= 6) {
      message.warning('最多只能添加6个选项');
      return;
    }
    setOptions([...options, '']);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) {
      message.warning('至少需要保留2个选项');
      return;
    }
    setOptions(options.filter((_, i) => i !== index));
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      message.error('请输入投票标题');
      return;
    }

    if (options.some((opt) => !opt.trim())) {
      message.error('所有选项不能为空');
      return;
    }

    if (!endTime) {
      message.error('请选择截止时间');
      return;
    }

    if (new Date(endTime) <= new Date()) {
      message.error('截止时间必须晚于当前时间');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/polls', {
        title,
        description,
        options,
        endTime,
        isAnonymous,
        allowComments,
      });
      message.success('投票创建成功');
      navigate(`/polls/${res.data.id}`);
    } catch (error: any) {
      message.error(error.response?.data?.error || '创建失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => navigate('/polls')}
        className="flex items-center gap-2 text-starlight/60 hover:text-neon-cyan transition-colors mb-6 font-rajdhani"
      >
        <ArrowLeft size={18} />
        返回列表
      </button>

      <div className="glass-card p-8 fade-in">
        <h2 className="font-orbitron text-2xl font-bold text-glow mb-8">创建新投票</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 标题 */}
          <div>
            <label className="block text-sm text-starlight/60 mb-2 font-rajdhani">投票标题 *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-deep-space/50 border border-stellar-gray focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-cyan/20 transition-all text-starlight font-rajdhani"
              placeholder="输入投票标题"
              required
            />
          </div>

          {/* 描述 */}
          <div>
            <label className="block text-sm text-starlight/60 mb-2 font-rajdhani">投票描述</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-lg bg-deep-space/50 border border-stellar-gray focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-cyan/20 transition-all text-starlight font-rajdhani resize-none"
              placeholder="描述投票内容和目的"
            />
          </div>

          {/* 选项列表 */}
          <div>
            <label className="block text-sm text-starlight/60 mb-2 font-rajdhani">投票选项 * (2-6个)</label>
            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={index} className="flex items-center gap-3">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    className="flex-1 px-4 py-3 rounded-lg bg-deep-space/50 border border-stellar-gray focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-cyan/20 transition-all text-starlight font-rajdhani"
                    placeholder={`选项 ${index + 1}`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    className="p-3 rounded-lg border border-stellar-gray hover:border-crisis-orange/50 hover:bg-crisis-orange/5 transition-all text-starlight/40 hover:text-crisis-orange"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addOption}
              className="mt-3 flex items-center gap-2 px-4 py-2 rounded-lg border border-stellar-gray hover:border-neon-cyan/50 transition-all text-starlight/60 hover:text-neon-cyan font-rajdhani text-sm"
            >
              <Plus size={16} />
              添加选项
            </button>
          </div>

          {/* 截止时间 */}
          <div>
            <label className="block text-sm text-starlight/60 mb-2 font-rajdhani">截止时间 *</label>
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-deep-space/50 border border-stellar-gray focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-cyan/20 transition-all text-starlight font-rajdhani"
              required
            />
          </div>

          {/* 开关选项 */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm text-starlight/60 font-rajdhani">匿名投票</label>
              <button
                type="button"
                onClick={() => setIsAnonymous(!isAnonymous)}
                className={`w-12 h-6 rounded-full transition-all ${
                  isAnonymous ? 'bg-neon-cyan/30 border-neon-cyan' : 'bg-stellar-gray border-stellar-gray'
                } border`}
              >
                <div className={`w-5 h-5 rounded-full bg-starlight transition-transform ${
                  isAnonymous ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm text-starlight/60 font-rajdhani">允许评论</label>
              <button
                type="button"
                onClick={() => setAllowComments(!allowComments)}
                className={`w-12 h-6 rounded-full transition-all ${
                  allowComments ? 'bg-neon-cyan/30 border-neon-cyan' : 'bg-stellar-gray border-stellar-gray'
                } border`}
              >
                <div className={`w-5 h-5 rounded-full bg-starlight transition-transform ${
                  allowComments ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
          </div>

          {/* 提交按钮 */}
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-neon py-3 text-lg"
          >
            {loading ? '创建中...' : '创建投票'}
          </button>
        </form>
      </div>
    </div>
  );
}
