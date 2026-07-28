export function CompanyLogo({ height = 28 }: { height?: number }) {
  return (
    <div className="dark:rounded-lg dark:bg-white dark:p-1">
      {/* eslint-disable-next-line @next/next/no-img-element -- static logo asset, no next/image optimization needed */}
      <img src="/theCurveLogo.png" alt="The Curve by kora" style={{ height }} className="w-auto" />
    </div>
  );
}
