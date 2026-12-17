export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-6 py-24 text-zinc-100">
      <div className="max-w-2xl text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-400">
          Meterline
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          LLM Cost Optimizer
        </h1>
        <p className="mt-4 text-base text-zinc-400 sm:text-lg">
          Estimate your monthly LLM API spend and see deterministic savings
          across model selection, routing, prompt caching, batching, and
          committed capacity.
        </p>
      </div>
    </main>
  );
}
