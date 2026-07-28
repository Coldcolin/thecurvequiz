"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { FormField } from "@/components/FormField";
import { ErrorState } from "@/components/ErrorState";
import type { ApiErrorBody } from "@/types";

type Stage = "email" | "details";

export default function CandidateInfoPage() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("email");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [background, setBackground] = useState("");

  const [emailError, setEmailError] = useState<string | null>(null);
  const [checkingEmail, setCheckingEmail] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleEmailCheck(event: FormEvent) {
    event.preventDefault();
    if (checkingEmail) return;
    setCheckingEmail(true);
    setEmailError(null);

    try {
      const res = await fetch("/api/allowed-emails/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const body: ApiErrorBody = await res.json();
        const details = body.error.details as Record<string, string[]> | undefined;
        setEmailError(details?.email?.[0] ?? body.error.message);
        return;
      }

      setStage("details");
    } catch {
      setEmailError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setCheckingEmail(false);
    }
  }

  function handleUseDifferentEmail() {
    setStage("email");
    setEmailError(null);
  }

  async function handleDetailsSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    try {
      const candidateRes = await fetch("/api/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          ...(background.trim() ? { background: background.trim() } : {}),
        }),
      });

      if (!candidateRes.ok) {
        const body: ApiErrorBody = await candidateRes.json();
        if (candidateRes.status === 403) {
          // Rare race: the allowlist slot was consumed between the stage-1
          // pre-check and this submit. Send the user back to stage 1 rather
          // than showing a confusing error next to Name/Background.
          setStage("email");
          setEmailError(body.error.message);
          return;
        }
        if (body.error.details && typeof body.error.details === "object") {
          setFieldErrors(body.error.details as Record<string, string[]>);
        } else {
          setSubmitError(body.error.message);
        }
        return;
      }

      const { id: candidateId } = (await candidateRes.json()) as { id: string };

      const sessionRes = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId }),
      });

      if (!sessionRes.ok) {
        setSubmitError("Couldn't start your assessment. Please try again.");
        return;
      }

      const { id: sessionId } = (await sessionRes.json()) as { id: string };
      router.push(`/quiz?session=${sessionId}`);
    } catch {
      setSubmitError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-center gap-8 px-6 py-12">
        {stage === "email" ? (
          <>
            <div className="space-y-2 text-center">
              <h1 className="text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
                What&rsquo;s your email?
              </h1>
              <p className="text-base text-foreground/60">
                We&rsquo;ll check that you&rsquo;ve been invited to take this assessment.
              </p>
            </div>

            <form onSubmit={handleEmailCheck} className="flex flex-col gap-5">
              <FormField
                id="email"
                label="Email"
                type="email"
                required
                autoFocus
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={emailError ?? undefined}
              />

              <button
                type="submit"
                disabled={checkingEmail}
                className="mt-2 min-h-11 rounded-full bg-brand px-8 py-3 text-base font-medium text-brand-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {checkingEmail ? "Checking…" : "Continue"}
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="space-y-2 text-center">
              <h1 className="text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
                First, a little about you
              </h1>
              <p className="text-base text-foreground/60">
                We&rsquo;ll use this to save your progress and show your results.
              </p>
            </div>

            {submitError && <ErrorState message={submitError} onRetry={() => setSubmitError(null)} />}

            <form onSubmit={handleDetailsSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <FormField id="email-display" label="Email" type="email" value={email} readOnly />
                <button
                  type="button"
                  onClick={handleUseDifferentEmail}
                  className="self-start text-xs font-medium text-foreground/60 underline-offset-2 hover:text-foreground hover:underline"
                >
                  Use a different email
                </button>
              </div>
              <FormField
                id="name"
                label="Full name"
                required
                autoFocus
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={fieldErrors.name?.[0]}
              />
              <FormField
                id="background"
                label="Current role or background (optional)"
                autoComplete="organization-title"
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                error={fieldErrors.background?.[0]}
              />

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 min-h-11 rounded-full bg-brand px-8 py-3 text-base font-medium text-brand-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {submitting ? "Starting…" : "Continue"}
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
