"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import type { ActionState } from "@/lib/validation/auth";

/**
 * Like useActionState, but does not let React reset the form after a failed submit
 * (React 19 clears uncontrolled fields, which would wipe a user's message on a validation error).
 * Server-side validation still runs; the typed values simply stay on screen.
 */
export function useFormAction(action: (prev: ActionState, form: FormData) => Promise<ActionState>, initial: ActionState) {
  const [state, run, pending] = useActionState(action, initial);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => run(data));
  };
  return { state, pending, onSubmit };
}
