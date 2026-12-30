export default function TestimonialsLoading() {
  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-16 min-h-[calc(100vh-76px)] animate-pulse">
      <div className="h-7 w-40 rounded-lg bg-foreground/10" />
      <div className="flex flex-col items-center gap-3 mt-8">
        <div className="h-7 w-52 rounded-full bg-primary/20" />
        <div className="h-10 w-96 max-w-full rounded-xl bg-foreground/12" />
        <div className="h-5 w-72 max-w-full rounded bg-foreground/8" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-36 rounded-2xl bg-varWhite border border-foreground/10"
          />
        ))}
      </div>
      <div className="max-w-2xl mx-auto mt-10 h-60 rounded-3xl bg-varWhite border border-primary/25" />
    </div>
  );
}
