import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { authMiddleware } from './middleware/auth.js';
import { pollRoutes } from './routes/polls.js';
import authRoutes from './routes/auth.js';
import { socketHandler } from './socket/handler.js';
import { memoryStore } from './services/memoryStore.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// 中间件
app.use(cors());
app.use(express.json());

// 初始化示例数据
memoryStore.initializeDemoData();

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/polls', pollRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Socket.io 连接处理
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socketHandler(io, socket);
});

// 启动服务器
const PORT = 3000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Demo accounts:`);
  console.log(`   Admin: admin@edf.space / admin123`);
  console.log(`   Voter: voter@edf.space / voter123`);
});
