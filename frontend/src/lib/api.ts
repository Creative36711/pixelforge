import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

function forceLogout(reason?: string) {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  if (reason) sessionStorage.setItem('authMessage', reason);
  window.location.href = '/login';
}

function extractErrorMessage(error: any): string {
  const message = error?.response?.data?.message;
  if (Array.isArray(message)) return message.join(' ');
  if (typeof message === 'string') return message;
  return '';
}

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const message = extractErrorMessage(error).toLowerCase();

    if (status === 403 && message.includes('заблок')) {
      forceLogout('Ваш аккаунт заблокирован. Обратитесь в поддержку.');
      return Promise.reject(error);
    }

    if (status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken });
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError: any) {
        const refreshStatus = refreshError?.response?.status;
        const refreshMessage = extractErrorMessage(refreshError).toLowerCase();
        if (refreshStatus === 403 && refreshMessage.includes('заблок')) {
          forceLogout('Ваш аккаунт заблокирован. Обратитесь в поддержку.');
          return Promise.reject(refreshError);
        }
        forceLogout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// ============ AUTH ============
export const authAPI = {
  register: (data: { email: string; username: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
  verifyEmail: (token: string) =>
    api.get(`/auth/verify-email?token=${token}`),
  resendVerification: (email: string) =>
    api.post('/auth/resend-verification', { email }),
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }),
};

// ============ USERS ============
export const usersAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (data: { username?: string; email?: string }) =>
    api.put('/users/me', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/users/me/password', data),
  deleteAccount: (data: { password: string }) =>
    api.delete('/users/me', { data }),
  getLeaderboard: (limit = 50) => api.get(`/users/leaderboard?limit=${limit}`),
  claimDailyBonus: () => api.post('/users/daily-bonus'),
};

// ============ DISCORD ============
export const discordAPI = {
  getOAuthUrl: () => api.get('/discord/oauth-url'),
  disconnect: () => api.delete('/discord/disconnect'),
};

// ============ GAMES ============
export const gamesAPI = {
  getAll: (params?: Record<string, any>) => api.get('/games', { params }),
  getBySlug: (slug: string) => api.get(`/games/${slug}`),
  getTags: () => api.get('/games/tags'),
  create: (data: any) => api.post('/games', data),
};

// ============ REVIEWS ============
export const reviewsAPI = {
  create: (data: { gameSlug: string; isPositive: boolean; content: string }) =>
    api.post('/reviews', data),
  getByGame: (gameSlug: string, page = 1) =>
    api.get(`/reviews/${gameSlug}?page=${page}`),
};

// ============ GAME RESULTS ============
export const gameResultsAPI = {
  submit: (data: any) => api.post('/game-results', data),
  getHistory: () => api.get('/game-results/history'),
  getPlayerBalance: () => api.get('/game-results/player-balance'),
};

// ============ TRANSACTIONS ============
export const transactionsAPI = {
  getAll: (page = 1) => api.get(`/transactions?page=${page}`),
  purchaseGame: (gameSlug: string) => api.post(`/transactions/purchase/${gameSlug}`),
  getLibrary: () => api.get('/transactions/library'),
  transferSparks: (data: { toUsername: string; amount: number }) =>
    api.post('/transactions/transfer', data),
};

// ============ YOOMONEY ============
export const yoomoneyAPI = {
  createPayment: (packId: string) =>
    api.post<{ label: string; quickPayParams: Record<string, string> }>(
      '/yoomoney/create-payment',
      { packId },
    ),
  createPremiumPayment: (packId: string) =>
    api.post<{ label: string; quickPayParams: Record<string, string> }>(
      '/yoomoney/create-payment',
      { packId },
    ),
};

// ============ ADMIN ============
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/admin/users', { params }),
  getUserById: (id: string) => api.get(`/admin/users/${id}`),
  updateUserRole: (id: string, role: string) =>
    api.put(`/admin/users/${id}/role`, { role }),
  grantPremium: (id: string, months: number) =>
    api.post(`/admin/users/${id}/premium`, { months }),
  banUser: (id: string, reason?: string) =>
    api.post(`/admin/users/${id}/ban`, { reason }),
  unbanUser: (id: string) =>
    api.post(`/admin/users/${id}/unban`),
  adjustSparks: (id: string, amount: number, reason?: string) =>
    api.post(`/admin/users/${id}/sparks`, { amount, reason }),
  adjustRating: (id: string, amount: number, reason?: string) =>
    api.post(`/admin/users/${id}/rating`, { amount, reason }),
  getGames: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/admin/games', { params }),
  createGame: (data: any) => api.post('/admin/games', data),
  updateGame: (id: string, data: any) => api.put(`/admin/games/${id}`, data),
  deleteGame: (id: string) => api.delete(`/admin/games/${id}`),
  hardDeleteGame: (id: string) => api.delete(`/admin/games/${id}/hard`),
  createPatch: (gameId: string, data: any) =>
    api.post(`/admin/games/${gameId}/patches`, data),
  updatePatch: (id: string, data: any) => api.put(`/admin/patches/${id}`, data),
  deletePatch: (id: string) => api.delete(`/admin/patches/${id}`),
  getReviews: (params?: { page?: number; limit?: number }) =>
    api.get('/admin/reviews', { params }),
  deleteReview: (id: string) => api.delete(`/admin/reviews/${id}`),
  getAllTransactions: (params?: { page?: number; limit?: number; userId?: string; type?: string }) =>
    api.get('/admin/transactions', { params }),
  getAllGameResults: (params?: { page?: number; limit?: number; userId?: string; gameId?: string }) =>
    api.get('/admin/game-results', { params }),
  getGamePatches: (gameId: string) =>
    api.get(`/admin/games/${gameId}/patches`),
};

// ============ GAMES SERVER ============
const GAMES_SERVER_URL = process.env.NEXT_PUBLIC_GAMES_URL || 'http://localhost:3001';

export const gamesServerAPI = {
  getVersions: (slug: string): Promise<{ data: { slug: string; versions: string[] } }> =>
    fetch(`${GAMES_SERVER_URL}/api/versions/${slug}`)
      .then(r => r.json())
      .then(data => ({ data })),
};

export default api;