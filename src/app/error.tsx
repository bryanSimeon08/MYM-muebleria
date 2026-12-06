"use client";

import { ErrorView } from "@/components/site/error-view";

export default function Error(props: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="flex flex-1 items-center justify-center">
      <ErrorView {...props} />
    </main>
  );
}
