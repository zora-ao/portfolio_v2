import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <p className="text-sm text-muted-foreground">404</p>
      <h1 className="mt-3 text-4xl font-bold tracking-[-0.03em] text-foreground lg:text-5xl">
        This page doesn&apos;t exist
      </h1>
      <p className="mt-5 max-w-[48ch] leading-relaxed text-muted-foreground">
        The link may be old or mistyped. Everything I&apos;ve made is on the
        home page.
      </p>
      <Link
        href="/"
        className="group mt-8 inline-flex w-fit items-center gap-2 text-sm font-medium text-foreground"
      >
        <ArrowLeft
          aria-hidden
          className="h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-x-1"
        />
        Back to home
      </Link>
    </main>
  );
}
