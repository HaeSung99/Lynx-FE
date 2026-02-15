import apiClient from './client';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
} from '../types/api';

export const authApi = {
  login: (body: LoginRequest) =>
    apiClient.post<LoginResponse>('/auth/login', body),

  register: (body: RegisterRequest) =>
    apiClient.post<RegisterResponse>('/auth/register', body),

  refresh: (body: RefreshTokenRequest) =>
    apiClient.post<RefreshTokenResponse>('/auth/refresh', body),
};
