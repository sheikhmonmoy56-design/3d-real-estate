export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-[#f3f5f8] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-10 animate-pulse">
        <div className="h-16 rounded-full bg-white/80 shadow-sm" />
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="h-7 w-56 rounded-full bg-slate-200" />
            <div className="h-28 rounded-2xl bg-slate-200" />
            <div className="h-12 w-3/4 rounded-xl bg-slate-200" />
          </div>
          <div className="h-[420px] rounded-[30px] bg-slate-200 lg:col-span-7" />
        </div>
      </div>
    </div>
  );
}
