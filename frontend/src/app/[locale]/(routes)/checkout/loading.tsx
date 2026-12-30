export default function CheckoutLoading() {
  return (
    <div className="lg:px-[60px] md:px-10 sm:px-[30px] px-5 pt-4 pb-16 min-h-[calc(100vh-76px)] animate-pulse">
      <div className="h-7 w-48 rounded-lg bg-foreground/10 mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="h-56 rounded-2xl bg-varWhite border border-foreground/10" />
          <div className="h-44 rounded-2xl bg-varWhite border border-foreground/10" />
        </div>
        <div className="lg:col-span-5 h-80 rounded-2xl bg-varWhite border border-primary/30" />
      </div>
    </div>
  );
}
