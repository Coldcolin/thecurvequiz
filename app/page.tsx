import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ESTIMATED_MINUTES, TOTAL_QUESTIONS } from "@/lib/constants";

export default function WelcomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <PageHeader />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center gap-8 px-6 py-16 text-center">
        <div className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-wide text-brand">
            Career fit assessment
          </p>
          <h1 className="text-[32px] font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
            Find the engineering or design track where you&rsquo;ll do your best work
          </h1>
          <p className="mx-auto max-w-md text-base text-foreground/70">
            A short set of questions about how you think and work, not a
            technical test. There are no right or wrong answers, just the
            ones that are true for you.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-foreground/60">
          <span>{TOTAL_QUESTIONS} questions</span>
          <span aria-hidden="true">·</span>
          <span>~{ESTIMATED_MINUTES} minutes</span>
          <span aria-hidden="true">·</span>
          <span>No right or wrong answers</span>
        </div>

        <Link
          href="/candidate"
          className="min-h-11 rounded-full bg-brand px-8 py-3 text-base font-medium text-brand-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Start Assessment
        </Link>
      </main>
    </div>
  );
}
