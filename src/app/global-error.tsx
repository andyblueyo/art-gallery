"use client";

import "./globals.css";
import ErrorPage from "./error";

// Shown only when the root layout itself fails, so it brings its own <html>,
// <body> and styles.
export default function GlobalError() {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">
        <ErrorPage />
      </body>
    </html>
  );
}
