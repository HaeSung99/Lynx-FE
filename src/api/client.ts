import axios, { type AxiosError } from 'axios';
import { API_BASE_URL } from '../config/env';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

/** 로컬 스토리지에서 accessToken 읽어서 요청 헤더에 붙임 */
const getStoredToken = (): string | null => {
  return localStorage.getItem('lynx_access_token');
};

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** 401 시 리프레시 시도 (선택) - 여기서는 단순히 로그아웃 처리만 */
apiClient.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('lynx_access_token');
      localStorage.removeItem('lynx_refresh_token');
    }
    return Promise.reject(err);
  }
);

export default apiClient;
