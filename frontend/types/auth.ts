export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role_id: string;
  role: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  status?: number | string;
  message?: string;
  data?: Partial<AuthUser> & {
    user?: AuthUser;
  };
}

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  welcomeName: string | null;
  welcomePending: boolean;
  login: (input: LoginInput) => Promise<AuthUser | null>;
  logout: () => Promise<void>;
  dismissWelcome: () => void;
  loadCurrentUser: () => Promise<AuthUser | null>;
}
