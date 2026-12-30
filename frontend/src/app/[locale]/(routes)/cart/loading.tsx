export default function CartLoading() {
  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-16 min-h-[calc(100vh-76px)] animate-pulse">
      <div className="h-7 w-36 rounded-lg bg-foreground/10 mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="h-12 rounded-xl bg-varWhite border border-foreground/10" />
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-varWhite border border-foreground/10"
            />
          ))}
        </div>
        <div className="lg:col-span-4 h-72 rounded-2xl bg-varWhite border border-primary/30" />
      </div>
    </div>
  );
}
