
export interface CurrencyPair {
  id: string;
  name: string;
  flagA: string;
  flagB: string;
  otc: boolean;
  basePrice: number;
  pricePrecision: number;
}

export type SignalType = 'CALL' | 'PUT' | 'WAIT';

export interface SignalResponse {
  type: SignalType;
  confidence: number;
  reason: string;
  expiry: string;
  candlePattern: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  marketSentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}

export enum AppState {
  SPLASH = 'SPLASH',
  AUTH = 'AUTH',
  REGISTER = 'REGISTER',
  LOADING = 'LOADING',
  SELECTOR = 'SELECTOR',
  SIGNAL = 'SIGNAL'
}
