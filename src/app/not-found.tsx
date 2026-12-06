import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[60vh] flex-col items-start justify-center py-16">
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-3 text-3xl font-bold">This page does not exist</h1>
      <p className="lead mt-3 max-w-xl">The link may be out of date. Start from the research page or open the hospital portal.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="btn-primary">
          Research
        </Link>
        <Link href="/portal/" className="btn-secondary">
          Hospital portal
        </Link>
      </div>
    </section>
  );
}
