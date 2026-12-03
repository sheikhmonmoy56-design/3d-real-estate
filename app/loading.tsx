export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="space-y-8 animate-pulse">
        <div className="h-8 w-56 rounded-full bg-slate-200" />
        <div className="h-14 w-2/3 rounded-2xl bg-slate-200" />
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-96 rounded-3xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
