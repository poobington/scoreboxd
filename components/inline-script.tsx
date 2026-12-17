"use client";

// A <script> that runs while the page's HTML loads, before the first paint.
// React warns about script tags it renders in the browser, so the browser copy
// is marked text/plain (inert); the server's copy is the one that ran.
// Pattern from node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
