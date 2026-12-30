export default function Loading() {
  return (
    <div className="min-h-[calc(100vh-76px)] flex flex-col items-center justify-center gap-4 px-4">
      <div className="relative w-14 h-14 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
        <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        <span className="w-3 h-3 rounded-full bg-primary shadow-[0_0_12px_var(--primary)] animate-pulse" />
      </div>
      <div className="flex flex-col items-center gap-1">
        <span className="text-sm font-extrabold tracking-[0.22em] uppercase text-foreground/85">
          SNEAKER
        </span>
        <span className="text-xs text-foreground/50">Preparing page...</span>
      </div>
    </div>
  );
}
