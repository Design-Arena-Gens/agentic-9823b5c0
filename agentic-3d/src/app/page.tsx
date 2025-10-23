export default function Home() {
  return (
    <div className="relative isolate overflow-hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 py-20 lg:flex-row lg:items-center">
        <div className="flex-1 space-y-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-4 py-1 text-sm text-emerald-300 shadow-lg shadow-emerald-500/10">
            ISO standard vehicle library · Real-time 3D customization
          </p>
          <h1 className="text-4xl font-semibold leading-tight sm:text-6xl">
            Design. Configure. Export. Your virtual garage, powered by Agentic
            intelligence.
          </h1>
          <p className="max-w-xl text-lg text-slate-300">
            Select any ISO-certified make and model, personalize every detail
            from paint to interior, and export production-ready assets for your
            team or clients.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/auth/register"
              className="rounded-full bg-emerald-400 px-6 py-3 text-sm font-medium text-slate-900 shadow-lg shadow-emerald-500/50 transition hover:bg-emerald-300"
            >
              Create Free Account
            </a>
            <a
              href="/dashboard"
              className="rounded-full border border-slate-700 px-6 py-3 text-sm font-medium text-slate-200 transition hover:border-emerald-400/70 hover:text-emerald-300"
            >
              Launch Configurator
            </a>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            <Stat label="ISO Models" value="320+" />
            <Stat label="Customization Parts" value="1.4k+" />
            <Stat label="Avg. build time saved" value="68%" />
          </div>
        </div>

        <div className="flex flex-1 justify-center">
          <div className="relative aspect-video w-full max-w-xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/70 p-4 shadow-2xl shadow-emerald-500/10 backdrop-blur">
            <video
              className="h-full w-full rounded-2xl object-cover"
              autoPlay
              loop
              muted
              playsInline
            >
              <source src="https://storage.googleapis.com/agentic-assets/car-loop.mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900/10 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-slate-950/80 p-4 text-sm text-slate-200 shadow-lg shadow-black/40 backdrop-blur">
              Live 3D editing · Real-time lighting adjustments · Export to GLTF
            </div>
          </div>
        </div>
      </div>

      <section className="border-t border-slate-800 bg-slate-950/60 py-16">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 md:grid-cols-3">
          <Feature
            title="Car Intelligence"
            description="Pull complete ISO-standard spec sheets with drivetrain, performance metrics, and validated trim data."
          />
          <Feature
            title="3D Modification Studio"
            description="Swap paint, wheels, aero, lighting, and interior surfaces with real-time physically-based rendering."
          />
          <Feature
            title="Export for Production"
            description="Save builds to profiles, export GLTF/OBJ, capture marketing stills, and share interactive previews."
          />
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-3xl font-semibold text-emerald-300">{value}</div>
      <div className="text-xs uppercase tracking-widest text-slate-400">
        {label}
      </div>
    </div>
  );
}

function Feature({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-emerald-500/5 transition hover:border-emerald-400/60 hover:shadow-emerald-500/20">
      <h3 className="text-lg font-semibold text-emerald-300">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-slate-300">
        {description}
      </p>
    </div>
  );
}
