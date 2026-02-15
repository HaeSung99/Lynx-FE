/**
 * 백엔드 DTO/엔티티 기반 API 타입 정의
 * - Auth: RegisterDto, LoginDto, RefreshTokenDto
 * - Stock: StockSearchDto, StockNewsDto, StockTokenDto
 * - Entities: StockCode, StockPrice, StockFeature
 */

/** StockPrice 엔티티 - 일봉 (volume은 bigint, JSON에서 number|string) */
export interface DailyPrice {
  id: number;
  code: string;
  date: string; // ISO 또는 "YYYY-MM-DD"
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number | string;
  macd?: number;
  macdSignal?: number;
  macdHistogram?: number;
  elderBullPower?: number;
  elderBearPower?: number;
  disparity5?: number;
  disparity20?: number;
  disparity60?: number;
  rsi?: number;
  ma5?: number;
  ma20?: number;
  ma60?: number;
  bbUpper?: number;
  bbMiddle?: number;
  bbLower?: number;
  bbWidth?: number;
  [key: string]: unknown;
}

/** 대시보드 종목 한 건 */
export interface DashboardStock {
  code: string;
  name: string;
  tradingAmount: number;
  dailyPrices: DailyPrice[];
}

/** 대시보드 API 응답 */
export interface DashboardResponse {
  message: string;
  stocks: DashboardStock[];
}

/** StockCode 엔티티 (marketType: KOSPI | KOSDAQ) */
export interface StockCode {
  code: string;
  name: string;
  marketType: string;
  createdAt?: string;
  updatedAt?: string;
}

/** StockPrice 엔티티 - 검색 응답용 */
export interface StockPriceItem {
  id: number;
  code: string;
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number | string;
  macd?: number;
  macdSignal?: number;
  macdHistogram?: number;
  rsi?: number;
  ma5?: number;
  ma20?: number;
  ma60?: number;
  bbUpper?: number;
  bbMiddle?: number;
  bbLower?: number;
  [key: string]: unknown;
}

/** StockFeature 엔티티 - 등락률/보조지표 */
export interface StockFeatureItem {
  id: number;
  code: string;
  date: string;
  openChangeRate: number;
  closeChangeRate: number;
  highChangeRate: number;
  lowChangeRate: number;
  volumeChangeRate?: number;
  [key: string]: unknown;
}

/** 종목 검색 API 응답 */
export interface StockSearchResponse {
  message: string;
  stock: StockCode;
  prices: StockPriceItem[];
  features: StockFeatureItem[];
}

/** 뉴스 한 건 (백엔드 응답) */
export interface NewsItem {
  title: string;
  description: string;
  url: string;
  publishedAt?: string;
  source?: string;
}

/** 종목 뉴스 API 응답 */
export interface StockNewsResponse {
  message: string;
  stock?: { code: string; name: string };
  news: NewsItem[];
}

/** 로그인 요청 (LoginDto) */
export interface LoginRequest {
  email: string;
  password: string;
}

/** 로그인 응답 */
export interface LoginResponse {
  message: string;
  accessToken: string;
  refreshToken: string;
}

/** 회원가입 요청 (RegisterDto: email, password 8자+, nickname) */
export interface RegisterRequest {
  email: string;
  password: string;
  nickname: string;
}

/** 회원가입 응답 */
export interface RegisterResponse {
  message: string;
  user: { email: string; nickname: string };
}

/** 토큰 갱신 요청 (RefreshTokenDto) */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/** 토큰 갱신 응답 */
export interface RefreshTokenResponse {
  message: string;
  accessToken: string;
  refreshToken: string;
}

/** KIS 토큰 요청 (StockTokenDto) */
export interface StockTokenRequest {
  appKey: string;
  appSecretKey: string;
}
