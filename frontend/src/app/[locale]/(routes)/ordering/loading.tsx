export default function OrderingLoading() {
  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-16 min-h-[calc(100vh-76px)] animate-pulse">
      <div className="h-7 w-40 rounded-lg bg-foreground/10 mb-6" />
      <div className="h-9 w-48 rounded-lg bg-foreground/12 mb-2" />
      <div className="h-4 w-72 rounded bg-foreground/8 mb-6" />
      <div className="flex flex-col gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-36 rounded-2xl bg-varWhite border border-foreground/10"
          />
        ))}
      </div>
    </div>
  );
}
