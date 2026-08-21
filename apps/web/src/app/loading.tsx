import { LoadingState } from "@/components/molecules/LoadingState";
export default function Loading() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <LoadingState label="Preparing your workspace…" />
    </main>
  );
}
