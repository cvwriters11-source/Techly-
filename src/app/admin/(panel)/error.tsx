"use client";

export default function AdminPanelError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const message =
    error.message && !error.message.startsWith("Minified React error")
      ? error.message
      : "This admin page could not load. The database may be offline.";

  return (
    <div className="rounded-[1.4rem] border border-red-400/30 bg-red-400/10 p-6">
      <h1 className="text-xl font-semibold text-white">This page could not load</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-red-100">{message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black"
      >
        Try again
      </button>
    </div>
  );
}
