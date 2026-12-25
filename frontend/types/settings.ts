export interface AppSettings {
  id: number;
  app_name: string;
  app_logo_url?: string;
  dana_number?: string;
  operational_status: "open" | "closed";
  shipping_cost: number;
  order_statuses: string[];
  created_at: string;
  updated_at: string;
}

export interface SettingsUpdateInput {
  app_name: string;
  app_logo_url: string;
  dana_number: string;
  operational_status: "open" | "closed";
  shipping_cost: number;
  order_statuses: string[];
}

export interface SettingsContextValue {
  settings: AppSettings | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  loadSettings: () => Promise<AppSettings | null>;
  updateSettings: (input: SettingsUpdateInput) => Promise<AppSettings | null>;
}
