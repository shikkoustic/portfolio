const STACK_TOOLS = [
  "YOLO11",
  "Timesformer",
  "ViTPose",
  "Transformers",
  "PyTorch",
  "FastAPI",
  "LangGraph",
  "LangChain",
  "MCP",
  "ChromaDB",
  "Scikit-Learn",
  "NumPy",
  "Supabase",
  "Node.js",
  "Flask",
  "MySQL",
  "MongoDB",
  "Next.js",
  "Vercel",
] as const;

export default function Stack() {
  return (
    <div
      aria-label="Tools and technologies used"
      className="relative overflow-hidden border-b border-line bg-[#F8FAFD] py-3.5"
    >
      {/* Soft edge fade masks */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#F8FAFD] to-transparent sm:w-24"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#F8FAFD] to-transparent sm:w-24"
      />

      <div className="marquee-track flex w-max items-center will-change-transform">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
            {STACK_TOOLS.map((tool) => (
              <span
                key={`${dup}-${tool}`}
                className="flex items-center gap-4 px-3 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-ink/75 sm:text-xs"
              >
                <span className="h-1 w-1 rounded-full bg-[#2563EB]/65" />
                <span>{tool}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
