import { create } from 'zustand';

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
  status: 'upcoming' | 'active' | 'ended';
  endTime: string;
  totalVotes: number;
  topOption: string;
  topOptionVotes: number;
}

export interface PollDetail extends Poll {
  creatorId: string;
  startTime: string;
  isAnonymous: boolean;
  allowComments: boolean;
  options: PollOption[];
  hasVoted: boolean;
  votedOptionId?: string;
}

interface PollState {
  polls: Poll[];
  currentPoll: PollDetail | null;
  filter: 'all' | 'active' | 'ended' | 'upcoming';
  loading: boolean;
  setPolls: (polls: Poll[]) => void;
  setCurrentPoll: (poll: PollDetail | null) => void;
  setFilter: (filter: 'all' | 'active' | 'ended' | 'upcoming') => void;
  setLoading: (loading: boolean) => void;
}

export const usePollStore = create<PollState>((set) => ({
  polls: [],
  currentPoll: null,
  filter: 'all',
  loading: false,
  setPolls: (polls) => set({ polls }),
  setCurrentPoll: (poll) => set({ currentPoll: poll }),
  setFilter: (filter) => set({ filter }),
  setLoading: (loading) => set({ loading }),
}));
