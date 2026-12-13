import Link from "next/link";
import { BrandLockup } from "@/components/public-header";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-page flex flex-col p-5 sm:p-10">
      <BrandLockup />
      <div className="flex-1 flex items-center justify-center">
        <div className="max-w-[420px] text-center flex flex-col items-center gap-4">
          <p className="text-sm font-semibold text-coral-ink">Page not found</p>
          <h1 className="text-3xl font-semibold tracking-[-0.02em]">We can&apos;t find that page</h1>
          <p className="text-muted">It may have moved. Go back to your overview to carry on.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/portal" className="h-11 px-5 rounded-[10px] bg-navy text-white font-semibold flex items-center">Back to overview</Link>
            <Link href="/" className="h-11 px-5 rounded-[10px] border border-line bg-white font-semibold flex items-center">Home page</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
