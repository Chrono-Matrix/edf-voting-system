import axios from 'axios';
import { useAuthStore } from '../stores/authStore';
import { mockApi } from './mockData';

// 检测是否为 Vercel 部署环境（无后端）
const IS_VERCEL = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';

const api = axios.create({
  baseURL: IS_VERCEL ? undefined : 'http://localhost:3000/api',
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Mock 模式 API 封装
const mockApiWrapper = {
  get: async (url: string, _config?: any) => {
    if (url.includes('/auth/me')) {
      const user = useAuthStore.getState().user;
      return { data: user };
    }
    if (url === '/polls' || url.startsWith('/polls?')) {
      const params = new URLSearchParams(url.split('?')[1] || '');
      const status = params.get('status') || undefined;
      return { data: mockApi.getPolls(status) };
    }
    if (url.match(/\/polls\/([^/]+)$/)) {
      const id = url.match(/\/polls\/([^/]+)$/)?.[1] || '';
      const userId = useAuthStore.getState().user?.id;
      return { data: mockApi.getPollDetail(id, userId) };
    }
    if (url.includes('/results')) {
      const id = url.match(/\/polls\/([^/]+)\/results/)?.[1] || '';
      const poll = mockApi.getPollDetail(id);
      return {
        data: {
          pollId: id,
          totalVotes: poll.totalVotes,
          options: poll.options.map((o: any) => ({
            optionId: o.id,
            optionText: o.text,
            voteCount: o.votes,
            percentage: poll.totalVotes > 0 ? ((o.votes / poll.totalVotes) * 100).toFixed(1) : '0',
          })),
        },
      };
    }
    return { data: null };
  },
  post: async (url: string, data?: any) => {
    if (url.includes('/auth/login')) {
      return { data: mockApi.login(data.email, data.password) };
    }
    if (url.includes('/vote')) {
      const id = url.match(/\/polls\/([^/]+)\/vote/)?.[1] || '';
      const userId = useAuthStore.getState().user?.id || '';
      return { data: mockApi.castVote(id, data.optionId, userId) };
    }
    if (url === '/polls') {
      const userId = useAuthStore.getState().user?.id || '';
      return { data: mockApi.createPoll(data, userId), status: 201 };
    }
    return { data: null };
  },
};

// 根据环境选择 API
const apiService = IS_VERCEL ? mockApiWrapper : api;

export default apiService;
