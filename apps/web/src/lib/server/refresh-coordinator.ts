import { createHash } from "node:crypto";

export function createRefreshCoordinator<T>(
  refresh: (refreshToken: string, context?: unknown) => Promise<T>,
) {
  const flights = new Map<string, Promise<T>>();

  return function coordinatedRefresh(refreshToken: string, context?: unknown) {
    const key = createHash("sha256").update(refreshToken).digest("hex");
    const active = flights.get(key);
    if (active) {
      return active;
    }

    const flight = refresh(refreshToken, context).finally(() => {
      if (flights.get(key) === flight) {
        flights.delete(key);
      }
    });
    flights.set(key, flight);
    return flight;
  };
}
