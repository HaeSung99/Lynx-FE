/**
 * 환경 변수 (Vite: import.meta.env.VITE_* 만 노출됨)
 * 로컬: .env.development → http://localhost:3000
 * 배포: .env.production → https://lostparty.com
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://lostparty.com';
