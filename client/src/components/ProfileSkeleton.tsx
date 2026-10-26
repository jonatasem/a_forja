
export function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-[#070708] text-white font-sans flex items-center justify-center p-6">
      <div className="w-full max-w-3xl rounded-3xl bg-[#121215] border border-zinc-800 p-8 shadow-2xl space-y-6 animate-pulse">
        <div className="h-8 w-40 bg-zinc-800 rounded-lg" />
        <div className="flex flex-col md:flex-row items-center gap-8 pt-4">
          <div className="w-32 h-32 rounded-2xl bg-zinc-800" />
          <div className="flex-1 space-y-4 w-full">
            <div className="h-4 w-1/3 bg-zinc-800 rounded" />
            <div className="h-6 w-3/4 bg-zinc-800 rounded" />
            <div className="h-4 w-1/4 bg-zinc-800 rounded" />
            <div className="h-6 w-1/2 bg-zinc-800 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}