export default function ProfileLoading() {
  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-6 pb-16 min-h-[calc(100svh-152px)] flex flex-col gap-6 animate-pulse">
      <div className="h-7 w-40 rounded-lg bg-foreground/10" />
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/25" />
          <div className="flex flex-col gap-2">
            <div className="h-6 w-40 rounded bg-foreground/10" />
            <div className="h-4 w-52 rounded bg-foreground/10" />
          </div>
        </div>
        <div className="hidden sm:flex flex-col gap-2">
          <div className="h-9 w-32 rounded-lg bg-varWhite border border-foreground/10" />
          <div className="h-9 w-36 rounded-lg bg-varWhite border border-foreground/10" />
        </div>
      </div>
      <div className="h-10 w-64 rounded-lg bg-varWhite border border-primary/25" />
      <div className="grid lg:grid-cols-4 md:grid-cols-3 grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-60 rounded-2xl bg-varWhite border border-foreground/10"
          />
        ))}
      </div>
    </div>
  );
}
