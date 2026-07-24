"use client";

import { ThemeProvider } from "next-themes";
import type { ComponentType, ReactNode } from "react";

import { ToastProvider } from "@/components/molecules/Toast";
import { TooltipProvider } from "@/components/molecules/Tooltip";
import { AuthSessionProvider } from "@/hooks/useAuthSession";

type AppProvidersProps = {
  children: ReactNode;
};

const NextThemeProvider = ThemeProvider as ComponentType<{
  attribute: "class";
  defaultTheme: string;
  enableSystem: boolean;
  children: ReactNode;
}>;

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <NextThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <AuthSessionProvider>
        <TooltipProvider>
          <ToastProvider>{children}</ToastProvider>
        </TooltipProvider>
      </AuthSessionProvider>
    </NextThemeProvider>
  );
}
