export default function PageLoader({ label = "Loading..." }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[calc(100vh-4rem)] w-full flex-col items-center justify-center gap-4 px-6 text-center"
    >
      <span
        aria-hidden="true"
        className="h-11 w-11 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600"
      />
      <span className="text-sm font-medium text-slate-600">{label}</span>
    </div>
  );
}
