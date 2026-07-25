// 内存数据存储（模拟 PostgreSQL + Redis）

export interface User {
  id: string;
  email: string;
  username: string;
  password: string;
  role: 'admin' | 'voter' | 'viewer';
  createdAt: string;
}

export interface PollOption {
  id: string;
  pollId: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  creatorId: string;
  status: 'upcoming' | 'active' | 'ended';
  startTime: string;
  endTime: string;
  isAnonymous: boolean;
  allowComments: boolean;
  options: PollOption[];
  voters: Map<string, string>; // userId -> optionId
  createdAt: string;
}

class MemoryStore {
  users: Map<string, User> = new Map();
  polls: Map<string, Poll> = new Map();

  initializeDemoData() {
    // 创建演示用户
    this.users.set('admin-1', {
      id: 'admin-1',
      email: 'admin@edf.space',
      username: 'System_Admin',
      password: 'admin123',
      role: 'admin',
      createdAt: new Date().toISOString(),
    });

    this.users.set('voter-1', {
      id: 'voter-1',
      email: 'voter@edf.space',
      username: 'Operator_01',
      password: 'voter123',
      role: 'voter',
      createdAt: new Date().toISOString(),
    });

    this.users.set('voter-2', {
      id: 'voter-2',
      email: 'voter2@edf.space',
      username: 'Operator_02',
      password: 'voter123',
      role: 'voter',
      createdAt: new Date().toISOString(),
    });

    // 创建示例投票
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // 进行中的投票
    const poll1: Poll = {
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
      voters: new Map(),
      createdAt: now.toISOString(),
    };
    this.polls.set('poll-1', poll1);

    // 待开始的投票
    const poll2: Poll = {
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
      voters: new Map(),
      createdAt: now.toISOString(),
    };
    this.polls.set('poll-2', poll2);

    // 已结束的投票
    const poll3: Poll = {
      id: 'poll-3',
      title: '基地能源分配优先级',
      description: '在能源供应紧张的情况下，确定各设施的能源分配优先级。',
      creatorId: 'admin-1',
      status: 'ended',
      startTime: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      endTime: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      isAnonymous: false,
      allowComments: true,
      options: [
        { id: 'opt-3-1', pollId: 'poll-3', text: '防御系统优先', votes: 45 },
        { id: 'opt-3-2', pollId: 'poll-3', text: '生命维持系统优先', votes: 38 },
        { id: 'opt-3-3', pollId: 'poll-3', text: '通信系统优先', votes: 22 },
      ],
      voters: new Map(),
      createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
    this.polls.set('poll-3', poll3);

    console.log('✅ Demo data initialized');
  }

  // 用户相关
  getUserByEmail(email: string): User | undefined {
    return Array.from(this.users.values()).find((u) => u.email === email);
  }

  getUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  // 投票相关
  getAllPolls(status?: string): Poll[] {
    let polls = Array.from(this.polls.values());
    if (status) {
      polls = polls.filter((p) => p.status === status);
    }
    return polls.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getPollById(id: string): Poll | undefined {
    return this.polls.get(id);
  }

  createPoll(poll: Poll): Poll {
    this.polls.set(poll.id, poll);
    return poll;
  }

  updatePoll(id: string, updates: Partial<Poll>): Poll | undefined {
    const poll = this.polls.get(id);
    if (!poll) return undefined;
    Object.assign(poll, updates);
    return poll;
  }

  // 投票操作
  castVote(pollId: string, optionId: string, userId: string): boolean {
    const poll = this.polls.get(pollId);
    if (!poll) return false;

    // 检查是否已投票
    if (poll.voters.has(userId)) {
      return false;
    }

    // 更新选项票数
    const option = poll.options.find((o) => o.id === optionId);
    if (!option) return false;

    option.votes++;
    poll.voters.set(userId, optionId);

    return true;
  }

  hasVoted(pollId: string, userId: string): boolean {
    const poll = this.polls.get(pollId);
    if (!poll) return false;
    return poll.voters.has(userId);
  }

  getVotedOptionId(pollId: string, userId: string): string | undefined {
    const poll = this.polls.get(pollId);
    if (!poll) return undefined;
    return poll.voters.get(userId);
  }
}

export const memoryStore = new MemoryStore();
