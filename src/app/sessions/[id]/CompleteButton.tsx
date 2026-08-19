"use client";

import { useTransition } from "react";
import { completeSession } from "./actions";
import { Button } from "@/components/ui/Button";

export function CompleteButton({ sessionId }: { sessionId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      onClick={() => startTransition(() => completeSession(sessionId))}
      disabled={isPending}
    >
      {isPending ? "Generating report..." : "Finish & see report"}
    </Button>
  );
}
