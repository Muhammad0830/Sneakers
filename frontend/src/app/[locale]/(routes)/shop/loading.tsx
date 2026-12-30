export default function ShopLoading() {
  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-12 flex flex-col gap-5 animate-pulse">
      <div className="flex items-center justify-between gap-4">
        <div className="h-7 w-36 rounded-lg bg-foreground/10" />
        <div className="h-5 w-40 rounded-lg bg-primary/20" />
      </div>
      <div className="h-18 w-full rounded-2xl bg-varWhite border border-foreground/10" />
      <div className="grid lg:grid-cols-4 md:grid-cols-3 grid-cols-2 lg:gap-8 md:gap-6 gap-3 mt-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-primary/20 bg-varWhite p-3 flex flex-col gap-3"
          >
            <div className="w-full aspect-square rounded-lg bg-foreground/8" />
            <div className="h-5 w-3/4 mx-auto rounded bg-foreground/10" />
            <div className="h-6 w-1/2 mx-auto rounded bg-primary/25" />
          </div>
        ))}
      </div>
    </div>
  );
}
