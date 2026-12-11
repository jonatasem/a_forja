// Loading skeleton mirroring the layout structure of the client profile page
export function ProfileSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando perfil"
      className="min-h-screen bg-[#070708] text-white font-sans flex items-start justify-center px-6 pt-32 pb-20"
    >
      <div className="w-full max-w-3xl rounded-3xl bg-[#121215] border border-zinc-800/80 p-8 shadow-2xl space-y-6 animate-pulse">
        <div className="h-8 w-40 bg-zinc-800 rounded-lg border-b border-zinc-800/40" />

        <div className="flex flex-col md:flex-row items-center gap-8 pt-2">
          <div className="w-32 h-32 rounded-2xl bg-zinc-800 shrink-0" />

          <div className="flex-1 space-y-4 w-full">
            <div className="space-y-1.5">
              <div className="h-3 w-24 bg-zinc-800/80 rounded" />
              <div className="h-5 w-2/3 bg-zinc-800 rounded" />
            </div>

            <div className="space-y-1.5">
              <div className="h-3 w-20 bg-zinc-800/80 rounded" />
              <div className="h-4 w-3/4 bg-zinc-800 rounded" />
            </div>

            <div className="space-y-1.5">
              <div className="h-3 w-28 bg-zinc-800/80 rounded" />
              <div className="h-4 w-1/2 bg-zinc-800 rounded" />
            </div>

            <div className="space-y-1.5">
              <div className="h-3 w-24 bg-zinc-800/80 rounded" />
              <div className="h-6 w-24 bg-zinc-800 rounded-full" />
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-800/80 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="h-3.5 w-36 bg-zinc-800/80 rounded" />
          <div className="h-9 w-full sm:w-40 bg-zinc-800 rounded-xl" />
        </div>
      </div>
    </div>
  );
}