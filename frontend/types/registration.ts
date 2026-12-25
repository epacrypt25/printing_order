export interface RegistrationInput {
  username: string;
  email: string;
  password: string;
}

export interface RegistrationResponse {
  message?: string;
}

export interface RegistrationContextValue {
  isSubmitting: boolean;
  error: string | null;
  success: string | null;
  register: (input: RegistrationInput) => Promise<boolean>;
}
