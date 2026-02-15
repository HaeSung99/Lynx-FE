import apiClient from './client';
import type {
  DashboardResponse,
  StockSearchResponse,
  StockNewsResponse,
  StockTokenRequest,
} from '../types/api';

export const stockApi = {
  getDashboard: () =>
    apiClient.get<DashboardResponse>('/stock/dashboard'),

  search: (keyword: string) =>
    apiClient.post<StockSearchResponse>('/stock/search', { keyword }),

  getNews: (keyword: string) =>
    apiClient.post<StockNewsResponse>('/stock/news', { keyword }),

  /** KIS REST API 토큰 발급 (JWT 필요) */
  getKisAuthToken: (body: StockTokenRequest) =>
    apiClient.post<{ message: string; data: unknown }>(
      '/stock/kis/restapi/auth/token',
      body
    ),

  /** KIS WebSocket 접속키 발급 (JWT 필요) */
  getKisWebSocketApproval: (body: StockTokenRequest) =>
    apiClient.post<{ message: string; data: unknown }>(
      '/stock/kis/websocket/auth/approval',
      body
    ),
};
