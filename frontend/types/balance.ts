export interface Balance {
  id_saldo?: string;
  id_users: string;
  saldo: number;
  updated_at?: string;
}

export interface TopUp {
  id_topup: string;
  id_users: string;
  username?: string;
  email?: string;
  amount: number;
  payment_method: "qris" | "dana" | string;
  proof_url?: string;
  status: "pending" | "paid" | "rejected" | "expired" | string;
  reference_code: string;
  rejection_reason?: string;
  created_at: string;
}

export interface BalanceContextValue {
  balance: Balance | null;
  topUps: TopUp[];
  adminTopUps: TopUp[];
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  danaNumber: string;
  loadBalance: () => Promise<void>;
  loadTopUps: () => Promise<void>;
  loadPaymentMethods: () => Promise<void>;
  createTopUp: (data: FormData) => Promise<TopUp | null>;
  loadAdminTopUps: () => Promise<void>;
  approveTopUp: (id: string) => Promise<boolean>;
  rejectTopUp: (id: string, reason?: string) => Promise<boolean>;
}
