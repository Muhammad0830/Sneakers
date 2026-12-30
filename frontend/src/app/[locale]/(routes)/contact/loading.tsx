export default function ContactLoading() {
  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-16 min-h-[calc(100vh-76px)] flex flex-col animate-pulse">
      <div className="h-7 w-36 rounded-lg bg-foreground/10" />
      <div className="max-w-5xl w-full mx-auto flex flex-col gap-6 mt-8">
        <div className="h-10 w-80 rounded-xl bg-foreground/12" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-varWhite border border-foreground/10"
            />
          ))}
        </div>
        <div className="h-56 rounded-2xl bg-varWhite border border-primary/25" />
      </div>
    </div>
  );
}
