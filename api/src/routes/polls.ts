import { Router, Response } from 'express';
import { authMiddleware, adminMiddleware, AuthRequest } from '../middleware/auth.js';
import { memoryStore } from '../services/memoryStore.js';
import { getServer } from '../socket/handler.js';

const router = Router();

// POST /api/polls - 创建投票（管理员）
router.post('/', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response) => {
  const { title, description, options, endTime, isAnonymous, allowComments } = req.body;

  if (!title || !options || options.length < 2) {
    return res.status(400).json({ error: '标题和至少2个选项不能为空' });
  }

  const pollId = `poll-${Date.now()}`;
  const pollOptions = options.map((text: string, index: number) => ({
    id: `opt-${pollId}-${index}`,
    pollId,
    text,
    votes: 0,
  }));

  const poll = memoryStore.createPoll({
    id: pollId,
    title,
    description: description || '',
    creatorId: req.user!.id,
    status: 'active',
    startTime: new Date().toISOString(),
    endTime: endTime || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    isAnonymous: isAnonymous || false,
    allowComments: allowComments || false,
    options: pollOptions,
    voters: new Map(),
    createdAt: new Date().toISOString(),
  });

  res.status(201).json(poll);
});

// GET /api/polls - 获取投票列表
router.get('/', (req: AuthRequest, res: Response) => {
  const { status } = req.query;

  const polls = memoryStore.getAllPolls(status as string);

  const result = polls.map((poll) => {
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

  res.json(result);
});

// GET /api/polls/:id - 获取投票详情
router.get('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  const poll = memoryStore.getPollById(req.params.id);

  if (!poll) {
    return res.status(404).json({ error: '投票不存在' });
  }

  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
  const hasVoted = memoryStore.hasVoted(poll.id, req.user!.id);
  const votedOptionId = memoryStore.getVotedOptionId(poll.id, req.user!.id);

  res.json({
    ...poll,
    totalVotes,
    hasVoted,
    votedOptionId,
  });
});

// POST /api/polls/:id/vote - 投票
router.post('/:id/vote', authMiddleware, (req: AuthRequest, res: Response) => {
  const { optionId } = req.body;
  const pollId = req.params.id;
  const userId = req.user!.id;

  if (!optionId) {
    return res.status(400).json({ error: '选项ID不能为空' });
  }

  const poll = memoryStore.getPollById(pollId);
  if (!poll) {
    return res.status(404).json({ error: '投票不存在' });
  }

  if (poll.status !== 'active') {
    return res.status(400).json({ error: '投票已结束或未开始' });
  }

  if (memoryStore.hasVoted(pollId, userId)) {
    return res.status(400).json({ error: '您已经投过票了' });
  }

  const success = memoryStore.castVote(pollId, optionId, userId);

  if (!success) {
    return res.status(400).json({ error: '投票失败' });
  }

  // 广播更新
  const io = getServer();
  if (io) {
    const updatedPoll = memoryStore.getPollById(pollId);
    if (updatedPoll) {
      const totalVotes = updatedPoll.options.reduce((sum, opt) => sum + opt.votes, 0);
      io.to(`poll-${pollId}`).emit('updateResults', {
        pollId,
        options: updatedPoll.options,
        totalVotes,
      });
    }
  }

  res.json({ success: true, message: '投票成功' });
});

// GET /api/polls/:id/results - 获取实时结果
router.get('/:id/results', (req: AuthRequest, res: Response) => {
  const poll = memoryStore.getPollById(req.params.id);

  if (!poll) {
    return res.status(404).json({ error: '投票不存在' });
  }

  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);

  res.json({
    pollId: poll.id,
    totalVotes,
    options: poll.options.map((opt) => ({
      optionId: opt.id,
      optionText: opt.text,
      voteCount: opt.votes,
      percentage: totalVotes > 0 ? ((opt.votes / totalVotes) * 100).toFixed(1) : '0',
    })),
  });
});

export { router as pollRoutes };
