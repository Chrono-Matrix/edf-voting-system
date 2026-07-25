import { Router, Request, Response } from 'express';
import { memoryStore } from '../services/memoryStore.js';
import { generateToken, authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/login - 用户登录
router.post('/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: '邮箱和密码不能为空' });
  }

  const user = memoryStore.getUserByEmail(email);

  if (!user || user.password !== password) {
    return res.status(401).json({ error: '邮箱或密码错误' });
  }

  const token = generateToken(user.id, user.email, user.role);

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    },
  });
});

// GET /api/auth/me - 获取当前用户信息
router.get('/me', authMiddleware, (req: AuthRequest, res: Response) => {
  const user = memoryStore.getUserById(req.user!.id);

  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }

  res.json({
    id: user.id,
    email: user.email,
    username: user.username,
    role: user.role,
  });
});

export default router;
