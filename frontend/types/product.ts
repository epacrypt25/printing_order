export interface Product {
  id: string;
  name_product: string;
  price: number;
  created_at: string;
}

export interface ProductInput {
  name_product: string;
  price: number;
}

export interface ProductContextValue {
  products: Product[];
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  loadProducts: () => Promise<void>;
  createProduct: (input: ProductInput) => Promise<Product | null>;
  updateProduct: (id: string, input: ProductInput) => Promise<Product | null>;
  deleteProduct: (id: string) => Promise<boolean>;
  clearError: () => void;
}
