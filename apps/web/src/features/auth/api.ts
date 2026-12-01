import { api } from '@/lib/axios';
import type { User } from '@/stores/auth-store';
import type { LoginInput, SignupInput } from './schemas';

type Session = { accessToken: string; user: User };

export const authApi = {
  login: async (input: LoginInput) => (await api.post<Session>('/auth/login', input)).data,
  signup: async (input: SignupInput) => (await api.post<Session>('/auth/signup', input)).data,
  logout: async () => {
    await api.post('/auth/logout');
  },
  me: async () => (await api.get<{ user: User }>('/auth/me')).data.user,
};
