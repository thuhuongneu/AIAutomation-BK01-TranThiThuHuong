export interface RegisterBody {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  avatarUrl?: string;
  phone?: string;
  address?: string;
  [extra: string]: unknown;
}

export interface LoginBody {
  email?: unknown;
  password?: unknown;
}

export interface LoginResponse {
  msg: string;
  accessToken: string;
  exp: string;
}

export interface UserInfo {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  phone?: string;
  address?: string;
  config?: unknown;
}

export interface BookBody {
  name: string;
  slug?: string;
  description?: string;
  status: 'AVAILABLE' | 'UNAVAILABLE';
  pictures?: string[];
  categories: string[];
  price: number;
  promotions?: string[];
}
