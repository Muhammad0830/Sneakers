export default function ProductDetailLoading() {
  return (
    <div className="mt-4 lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pb-16 flex flex-col gap-6 animate-pulse">
      <div className="h-7 w-56 rounded-lg bg-foreground/10" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-center min-h-[420px]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-14 h-14 rounded-lg bg-varWhite border border-foreground/10"
              />
            ))}
          </div>
          <div className="w-full max-w-sm aspect-square rounded-3xl bg-varWhite border border-foreground/10" />
        </div>
        <div className="rounded-2xl border border-primary/30 bg-varWhite p-6 flex flex-col gap-4">
          <div className="h-8 w-2/3 rounded-lg bg-foreground/12" />
          <div className="h-9 w-1/3 rounded-lg bg-primary/25" />
          <div className="flex gap-2 pt-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-10 h-9 rounded-md bg-foreground/10" />
            ))}
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-7 h-7 rounded-full bg-foreground/10" />
            ))}
          </div>
          <div className="h-11 w-full rounded-xl bg-primary/30 mt-2" />
        </div>
      </div>
    </div>
  );
}
