"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { DisplayConfig } from "@/config/env";
const DisplayConfigContext = createContext<DisplayConfig>({
  locale: "en-GB",
  timeZone: "UTC",
  deploymentMode: "development",
});
export function DisplayConfigProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: DisplayConfig;
}) {
  return (
    <DisplayConfigContext.Provider value={value}>
      {children}
    </DisplayConfigContext.Provider>
  );
}
export function useDisplayConfig() {
  return useContext(DisplayConfigContext);
}
