"use client";

import { Wordmark } from "@/components/layout/Wordmark";

// Shown in place of any page that fails to load. "Try again" reloads rather
// than calling reset(), which wouldn't ask the server for the page again.
export default function ErrorPage() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-6 text-center">
      <Wordmark size="lg" className="mb-8" />
      <h1 className="font-serif text-2xl text-brown mb-2">something went wrong</h1>
      <p className="text-brown-muted text-sm mb-8 max-w-sm">
        This page didn&apos;t load. Please try again in a moment.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="text-sm text-gold hover:underline underline-offset-2"
      >
        try again
      </button>
    </div>
  );
}
