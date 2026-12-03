export type Project = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  longDescription: string;
  tags: string[];
  accent: string;
  status: "live" | "in progress";
  period: string;
  href: string;
  githubUrl?: string;
};

export const projects: Project[] = [
  {
    id: "criclens",
    name: "CricLens",
    tagline: "Cricket, broken into frames",
    description: "Pose LSTM shot classifier + contrastive GRU scoring across 22.4k cricket clips.",
    longDescription:
      "End-to-end cricket coaching pipeline trained on 22,420 deduplicated broadcast clips across six sources. YOLO11 + ByteTrack and a 92.9% batter finder isolate the striker, ViTPose-Base extracts 17 COCO joints across T=32 frames, a calibrated Pose LSTM classifies shots (78.5% 8-shot, 87.8% calibrated 5-shot at 84% coverage), and a residual-target Siamese GRU scores body-part technique alongside classical-CV pitch calibration and deterministic coaching notes.",
    tags: ["PyTorch", "YOLO11", "ViTPose", "FastAPI", "OpenCV"],
    accent: "#2F8F62",
    status: "in progress",
    period: "Sept – Nov 2026",
    href: "#",
  },
  {
    id: "vayu",
    name: "Vayu",
    tagline: "Air quality, forecasted",
    description: "Satellite + weather data in, 5-region Delhi AQI forecast out across 5 ML models.",
    longDescription:
      "Ingests Google Earth Engine MODIS (AOD) and Sentinel-5P (NO₂, CO, SO₂) imagery alongside Open-Meteo weather telemetry for five Delhi regions (~16k two-hourly rows each, 33 engineered features). Trains CatBoost, LightGBM, XGBoost, Random Forest, and a RobustScaler-clipped GRU per region (best regional R² 0.585–0.675), served in Flask with Chart.js forecasts and Gemini 2.5 Flash AirChat.",
    tags: ["Python", "CatBoost", "XGBoost", "TensorFlow", "Flask"],
    accent: "#1E9BB0",
    status: "in progress",
    period: "Mar – May 2026",
    href: "https://vayu-aqi-forecasting.onrender.com",
    githubUrl: "https://github.com/shikkoustic/vayu-website-ml",
  },
  {
    id: "examen",
    name: "Examen",
    tagline: "RAG, for actually studying",
    description: "LangGraph Study Agent + multi-agent Research pipeline over shared Chroma + MCP.",
    longDescription:
      "Dual-mode AI study platform uniting a LangGraph Study Agent—routing queries across three stdio MCP tool servers (notes, quiz, YouTube) over a shared ChromaDB HTTP daemon with MiniLM dense retrieval and cross-encoder reranking—with a concurrent 6-role Research Agent (Planner, Researcher, Critic retry loop, Analyst, Writer, Editor) backed by Tavily and Jina Reader.",
    tags: ["FastAPI", "LangGraph", "ChromaDB", "MCP", "React"],
    accent: "#7B5CE0",
    status: "in progress",
    period: "Jun – Jul 2026",
    href: "#",
    githubUrl: "https://github.com/shikkoustic/ai-assistant",
  },
  {
    id: "resumeforge",
    name: "ResumeForge AI",
    tagline: "Resume, scored and rewritten",
    description: "Two-stage JD diagnostic + weak-bullet rewriter across a 4-model fallback chain.",
    longDescription:
      "A strict two-prompt pipeline on Streamlit: P1 scores a PDF/text resume on a 100-point five-axis rubric against a job description and isolates weak lines at temperature 0.0, then P2 rewrites only those flagged bullets at temperature 0.2. Separating diagnosis from generation eliminated fabricated metrics across all 13 eval cases (vs. 9–13 fabrications in single-prompt baselines) across a Groq + Gemini failover chain.",
    tags: ["Streamlit", "Groq", "Gemini API", "Python"],
    accent: "#D98A32",
    status: "in progress",
    period: "Nov 2026",
    href: "https://forge-resume.streamlit.app",
    githubUrl: "https://github.com/shikkoustic/resumeforge-ai",
  },
  {
    id: "basecase",
    name: "BaseCase",
    tagline: "DSA, curated and tracked",
    description: "669 DSA problems, 26 topics, one roadmap. Progress dashboard + contest tracker.",
    longDescription:
      "669 curated problems (559 LeetCode, 110 CodeChef) organized across 26 progressive topics in Postgres via Drizzle ORM and postgres-js. Combines per-user handle ownership proofs, daily Vercel cron snapshots in Mumbai (bom1), and a unified contest tracker.",
    tags: ["Next.js", "Drizzle ORM", "Supabase", "TypeScript"],
    accent: "#3659E3",
    status: "live",
    period: "Oct 2026",
    href: "https://basecase-red.vercel.app",
    githubUrl: "https://github.com/shikkoustic/dsa-club",
  },
];
