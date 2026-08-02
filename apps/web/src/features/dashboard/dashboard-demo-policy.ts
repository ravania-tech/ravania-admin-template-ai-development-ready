export function dashboardDemoEnabled(
  input: Record<string, string | undefined> = process.env,
) {
  const explicit = input.DASHBOARD_DEMO_ENABLED;
  if (explicit != null) return explicit === "true";
  return input.NODE_ENV !== "production";
}
