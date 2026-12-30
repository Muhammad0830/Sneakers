export default function HomeLoading() {
  return (
    <div className="min-h-[calc(100vh-76px)] sm:px-10 lg:px-16 px-4 pt-8 pb-14 flex flex-col sm:flex-row items-center gap-10 animate-pulse">
      {/* Left Hero Column Skeleton */}
      <div className="lg:w-[46%] md:w-[52%] sm:w-[55%] w-full flex flex-col gap-5">
        <div className="h-8 w-64 rounded-full bg-primary/20 mx-auto sm:mx-0" />
        <div className="flex flex-col gap-3">
          <div className="h-11 w-full rounded-xl bg-foreground/12" />
          <div className="h-11 w-4/5 rounded-xl bg-foreground/12 mx-auto sm:mx-0" />
          <div className="h-5 w-3/4 rounded-lg bg-foreground/8 mx-auto sm:mx-0 mt-1" />
        </div>
        <div className="flex flex-wrap justify-center sm:justify-start gap-2">
          <div className="h-8 w-28 rounded-lg bg-varWhite border border-foreground/10" />
          <div className="h-8 w-32 rounded-lg bg-varWhite border border-foreground/10" />
          <div className="h-8 w-36 rounded-lg bg-varWhite border border-foreground/10" />
        </div>
        <div className="flex justify-center sm:justify-start gap-3 pt-1">
          <div className="h-11 w-36 rounded-xl bg-primary/35" />
          <div className="h-11 w-40 rounded-xl bg-varWhite border border-foreground/10" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2">
          <div className="lg:col-span-7 h-20 rounded-2xl bg-varWhite border border-primary/25" />
          <div className="lg:col-span-5 grid grid-cols-3 gap-2">
            <div className="h-20 rounded-xl bg-varWhite border border-foreground/10" />
            <div className="h-20 rounded-xl bg-varWhite border border-foreground/10" />
            <div className="h-20 rounded-xl bg-varWhite border border-foreground/10" />
          </div>
        </div>
      </div>

      {/* Right Sneaker Showcase Skeleton */}
      <div className="hidden sm:flex flex-1 items-center justify-center min-h-[420px]">
        <div className="w-72 h-72 lg:w-88 lg:h-88 rounded-full bg-primary/15 border border-primary/25" />
      </div>
    </div>
  );
}
