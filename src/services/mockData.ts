// Mock 数据服务（用于 Vercel 部署，无后端时可用）

export interface MockUser {
  id: string;
  email: string;
  username: string;
  role: 'admin' | 'voter' | 'viewer';
}

export interface MockPollOption {
  id: string;
  pollId: string;
  text: string;
  votes: number;
}

export interface MockPoll {
  id: string;
  title: string;
  description: string;
  creatorId: string;
  status: 'upcoming' | 'active' | 'ended';
  startTime: string;
  endTime: string;
  isAnonymous: boolean;
  allowComments: boolean;
  options: MockPollOption[];
  voters: Record<string, string>; // userId -> optionId
  createdAt: string;
}

// 演示用户
const mockUsers: MockUser[] = [
  { id: 'admin-1', email: 'admin@edf.space', username: 'System_Admin', role: 'admin' },
  { id: 'voter-1', email: 'voter@edf.space', username: 'Operator_01', role: 'voter' },
  { id: 'voter-2', email: 'voter2@edf.space', username: 'Operator_02', role: 'voter' },
];

// 演示投票数据
const now = new Date();
const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
const yesterday = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);

export const mockPolls: MockPoll[] = [
  {
    id: 'poll-1',
    title: '木卫二前哨防御方案选择',
    description: '面对即将到来的外星威胁，我们需要选择最佳的防御策略。请各位操作员投票选择您认为最合适的方案。',
    creatorId: 'admin-1',
    status: 'active',
    startTime: now.toISOString(),
    endTime: tomorrow.toISOString(),
    isAnonymous: false,
    allowComments: true,
    options: [
      { id: 'opt-1-1', pollId: 'poll-1', text: '方案A：加强防御护盾', votes: 12 },
      { id: 'opt-1-2', pollId: 'poll-1', text: '方案B：主动出击', votes: 8 },
      { id: 'opt-1-3', pollId: 'poll-1', text: '方案C：撤退至安全区域', votes: 5 },
    ],
    voters: {},
    createdAt: now.toISOString(),
  },
  {
    id: 'poll-2',
    title: '深空探测器发射时间窗口',
    description: '选择最佳的探测器发射时间窗口，考虑燃料消耗、信号传输延迟等因素。',
    creatorId: 'admin-1',
    status: 'upcoming',
    startTime: tomorrow.toISOString(),
    endTime: nextWeek.toISOString(),
    isAnonymous: true,
    allowComments: false,
    options: [
      { id: 'opt-2-1', pollId: 'poll-2', text: '窗口A：72小时后', votes: 0 },
      { id: 'opt-2-2', pollId: 'poll-2', text: '窗口B：一周后', votes: 0 },
      { id: 'opt-2-3', pollId: 'poll-2', text: '窗口C：两周后', votes: 0 },
    ],
    voters: {},
    createdAt: now.toISOString(),
  },
  {
    id: 'poll-3',
    title: '基地能源分配优先级',
    description: '在能源供应紧张的情况下，确定各设施的能源分配优先级。',
    creatorId: 'admin-1',
    status: 'ended',
    startTime: lastWeek.toISOString(),
    endTime: yesterday.toISOString(),
    isAnonymous: false,
    allowComments: true,
    options: [
      { id: 'opt-3-1', pollId: 'poll-3', text: '防御系统优先', votes: 45 },
      { id: 'opt-3-2', pollId: 'poll-3', text: '生命维持系统优先', votes: 38 },
      { id: 'opt-3-3', pollId: 'poll-3', text: '通信系统优先', votes: 22 },
    ],
    voters: {},
    createdAt: lastWeek.toISOString(),
  },
];

// 模拟 API 响应
export const mockApi = {
  login: (email: string, password: string) => {
    const user = mockUsers.find((u) => u.email === email);
    if (user && (password === 'admin123' || password === 'voter123')) {
      return {
        token: 'mock-token-' + user.id,
        user: { id: user.id, email: user.email, username: user.username, role: user.role },
      };
    }
    throw { response: { data: { error: '邮箱或密码错误' } } };
  },

  getPolls: (status?: string) => {
    let polls = mockPolls;
    if (status && status !== 'all') {
      polls = polls.filter((p) => p.status === status);
    }
    return polls.map((poll) => {
      const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
      const topOption = poll.options.reduce((max, opt) => (opt.votes > max.votes ? opt : max), poll.options[0]);
      return {
        id: poll.id,
        title: poll.title,
        description: poll.description,
        status: poll.status,
        endTime: poll.endTime,
        totalVotes,
        topOption: topOption?.text || '',
        topOptionVotes: topOption?.votes || 0,
      };
    });
  },

  getPollDetail: (id: string, userId?: string) => {
    const poll = mockPolls.find((p) => p.id === id);
    if (!poll) throw { response: { data: { error: '投票不存在' } } };
    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
    return {
      ...poll,
      totalVotes,
      hasVoted: userId ? !!poll.voters[userId] : false,
      votedOptionId: userId ? poll.voters[userId] : undefined,
    };
  },

  castVote: (pollId: string, optionId: string, userId: string) => {
    const poll = mockPolls.find((p) => p.id === pollId);
    if (!poll) throw { response: { data: { error: '投票不存在' } } };
    if (poll.voters[userId]) throw { response: { data: { error: '您已经投过票了' } } };
    const option = poll.options.find((o) => o.id === optionId);
    if (!option) throw { response: { data: { error: '选项不存在' } } };
    option.votes++;
    poll.voters[userId] = optionId;
    return { success: true, message: '投票成功' };
  },

  createPoll: (data: any, userId: string) => {
    const pollId = 'poll-' + Date.now();
    const poll: MockPoll = {
      id: pollId,
      title: data.title,
      description: data.description || '',
      creatorId: userId,
      status: 'active',
      startTime: new Date().toISOString(),
      endTime: data.endTime,
      isAnonymous: data.isAnonymous || false,
      allowComments: data.allowComments || false,
      options: data.options.map((text: string, i: number) => ({
        id: `opt-${pollId}-${i}`,
        pollId,
        text,
        votes: 0,
      })),
      voters: {},
      createdAt: new Date().toISOString(),
    };
    mockPolls.unshift(poll);
    return poll;
  },
};
