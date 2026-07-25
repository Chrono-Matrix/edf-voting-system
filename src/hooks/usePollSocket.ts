import { useEffect } from 'react';
import { connectSocket, disconnectSocket } from '../services/socket';
import { usePollStore } from '../stores/pollStore';
import api from '../services/api';

export const usePollSocket = (pollId: string | undefined) => {
  const setCurrentPoll = usePollStore((s) => s.setCurrentPoll);

  useEffect(() => {
    if (!pollId) return;

    const socket = connectSocket();

    socket.emit('joinPoll', pollId);

    socket.on('updateResults', async (data) => {
      console.log('Received update:', data);
      // 重新获取投票详情
      try {
        const response = await api.get(`/polls/${pollId}`);
        setCurrentPoll(response.data);
      } catch (error) {
        console.error('Failed to refresh poll:', error);
      }
    });

    return () => {
      socket.emit('leavePoll', pollId);
      socket.off('updateResults');
      disconnectSocket();
    };
  }, [pollId, setCurrentPoll]);
};
