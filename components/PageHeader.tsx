import { CompanyLogo } from "@/components/CompanyLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

export function PageHeader() {
  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-6 sm:px-8">
      <CompanyLogo height={60} />
      <ThemeToggle />
    </header>
  );
}
