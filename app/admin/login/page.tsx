import { PageHeader } from "@/components/PageHeader";
import { PasscodeForm } from "@/components/admin/PasscodeForm";

export default function AdminLoginPage() {
  return (
    <div className="flex flex-1 flex-col">
      <PageHeader />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center gap-8 px-6 py-16">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Admin access
          </h1>
          <p className="text-sm text-foreground/60">
            Enter the admin passcode to view candidate results.
          </p>
        </div>
        <PasscodeForm />
      </main>
    </div>
  );
}
