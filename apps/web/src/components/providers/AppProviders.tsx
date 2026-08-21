"use client";

import { ThemeProvider } from "next-themes";
import type { ComponentType, ReactNode } from "react";

import { ToastProvider } from "@/components/molecules/Toast";
import { TooltipProvider } from "@/components/molecules/Tooltip";
import { AuthSessionProvider } from "@/hooks/useAuthSession";
import { DisplayConfigProvider } from "@/components/providers/DisplayConfigProvider";
import type { DisplayConfig } from "@/config/env";

type AppProvidersProps = {
  children: ReactNode;
  displayConfig: DisplayConfig;
};

const NextThemeProvider = ThemeProvider as ComponentType<{
  attribute: "class";
  defaultTheme: string;
  enableSystem: boolean;
  children: ReactNode;
}>;

export function AppProviders({ children, displayConfig }: AppProvidersProps) {
  return (
    <NextThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <DisplayConfigProvider value={displayConfig}>
        <AuthSessionProvider>
          <TooltipProvider>
            <ToastProvider>{children}</ToastProvider>
          </TooltipProvider>
        </AuthSessionProvider>
      </DisplayConfigProvider>
    </NextThemeProvider>
  );
}
