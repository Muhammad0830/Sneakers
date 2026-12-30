export default function AuthLoading() {
  return (
    <div className="min-h-[calc(100vh-76px)] lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-14 flex flex-col animate-pulse">
      <div className="h-7 w-40 rounded-lg bg-foreground/10" />
      <div className="flex-1 flex items-center justify-center mt-6">
        <div className="w-full max-w-[900px] min-h-[470px] rounded-3xl border border-primary/30 bg-varWhite p-8 grid grid-cols-1 sm:grid-cols-2 gap-8 items-center">
          <div className="flex flex-col gap-4">
            <div className="h-9 w-40 mx-auto rounded-lg bg-primary/25" />
            <div className="h-4 w-56 mx-auto rounded bg-foreground/10" />
            <div className="h-11 w-full rounded-xl bg-foreground/8 mt-2" />
            <div className="h-11 w-full rounded-xl bg-foreground/8" />
            <div className="h-11 w-full rounded-xl bg-primary/30 mt-2" />
          </div>
          <div className="hidden sm:flex items-center justify-center">
            <div className="w-64 h-64 rounded-full bg-primary/15" />
          </div>
        </div>
      </div>
    </div>
  );
}
