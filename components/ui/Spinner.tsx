export function Spinner() {
  return (
    <div className="flex items-center justify-center gap-2 py-8 text-zinc-500 dark:text-zinc-400">
      <span
        aria-hidden
        className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600 dark:border-zinc-700 dark:border-t-zinc-300"
      />
      <span role="status">Searching for the best combinations…</span>
    </div>
  );
}
