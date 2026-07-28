import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { EmailUploadForm } from "@/components/admin/EmailUploadForm";

export default function AdminEmailsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <PageHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Approved emails</h1>
          <Link
            href="/admin"
            className="text-sm font-medium text-foreground/60 transition-colors hover:text-foreground"
          >
            Back to results
          </Link>
        </div>

        <p className="mb-6 max-w-xl text-sm text-foreground/70">
          Upload an .xlsx file of pre-approved emails. Only the first sheet is read: a header cell
          containing &ldquo;email&rdquo; is detected automatically, otherwise the first column is
          used. Each email can be used to start the assessment once.
        </p>

        <EmailUploadForm />
      </main>
    </div>
  );
}
