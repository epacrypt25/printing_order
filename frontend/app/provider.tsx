"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/contexts/auth-context";
import { RegistrationProvider } from "@/contexts/registration-context";
import { ProductProvider } from "@/contexts/product-context";
import { OrderProvider } from "@/contexts/order-context";
import { BalanceProvider } from "@/contexts/balance-context";
import { SettingsProvider } from "@/contexts/settings-context";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <RegistrationProvider>
        <ProductProvider>
          <OrderProvider>
            <BalanceProvider>
              <SettingsProvider>{children}</SettingsProvider>
            </BalanceProvider>
          </OrderProvider>
        </ProductProvider>
      </RegistrationProvider>
    </AuthProvider>
  );
}
