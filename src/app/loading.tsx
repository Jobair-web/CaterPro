import { Spinner } from "@/components/ui";
export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Spinner label="Preparing your table…" />
    </main>
  );
}
