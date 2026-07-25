import { Server, Socket } from 'socket.io';

let ioInstance: Server | null = null;

export const getServer = (): Server | null => ioInstance;

export const socketHandler = (io: Server, socket: Socket) => {
  ioInstance = io;

  console.log(`Socket connected: ${socket.id}`);

  // 加入投票房间
  socket.on('joinPoll', (pollId: string) => {
    const room = `poll-${pollId}`;
    socket.join(room);
    console.log(`Socket ${socket.id} joined room: ${room}`);
    socket.to(room).emit('userJoined', { socketId: socket.id });
  });

  // 离开投票房间
  socket.on('leavePoll', (pollId: string) => {
    const room = `poll-${pollId}`;
    socket.leave(room);
    console.log(`Socket ${socket.id} left room: ${room}`);
  });

  // 断开连接
  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
};
