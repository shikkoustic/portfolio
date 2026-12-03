export type CaseStudyMetric = {
  value: string;
  label: string;
  detail: string;
};

export type CaseStudyStage = {
  stage: string;
  tech: string;
  detail: string;
};

export type CaseStudyDecision = {
  title: string;
  context: string;
  decision: string;
  impact: string;
};

export type CaseStudyChallenge = {
  title: string;
  symptom: string;
  rootCause: string;
  fix: string;
};

export type CaseStudyBenchmark = {
  title: string;
  caption: string;
  headers: string[];
  rows: string[][];
};

export type CaseStudy = {
  id: string;
  index: string;
  kind: "Deployed Web App" | "Local Research Platform";
  title: string;
  byline: string;
  role: string;
  repoUrl?: string;
  repoNote?: string;
  heroMetrics: [CaseStudyMetric, CaseStudyMetric, CaseStudyMetric, CaseStudyMetric];
  problem: {
    summary: string;
    constraints: string[];
  };
  architecture: {
    summary: string;
    flow: CaseStudyStage[];
  };
  decisions: CaseStudyDecision[];
  benchmarks: CaseStudyBenchmark;
  challenges: CaseStudyChallenge[];
  limitations: string[];
  takeaway: string;
};

export const caseStudies: CaseStudy[] = [
  {
    id: "criclens",
    index: "01",
    kind: "Local Research Platform",
    title: "CricLens: Deduplicated Pose Kinematics & Contrastive Technique Scoring",
    byline: "Computer vision pipeline & empirical label-collinearity study",
    role: "ML & Computer Vision Architect",
    heroMetrics: [
      { value: "22,420", label: "Canonical Clips", detail: "Deduplicated from 24,032 across 6 sources" },
      { value: "87.8%", label: "Calibrated Shot Acc", detail: "T=1.3306 · 0.60 conf (83.9% coverage) · 78.5% 8-shot" },
      { value: "0.125 ρ", label: "Contrastive Partial-ρ", detail: "vs 0.019 VAE · 95% CI [+0.049, +0.165]" },
      { value: "14.1 s", label: "Median App Latency", detail: "Down from 28.2s after cutting local Qwen2.5 LLM" },
    ],
    problem: {
      summary:
        "Published cricket shot benchmarks suffer from pervasive clip leakage (74 duplicate clusters crossing native train/val/test folders in CricShot10 alone) and heavy quality-score collinearity (five body-part ratings in CricketVision share PC1 = 97.5% variance). CricLens cleans a unified multi-source corpus and delivers frame-by-frame pose tracking, calibrated stroke recognition, residual contrastive part scoring, and classical-CV pitch calibration in a single CPU-friendly FastAPI app.",
      constraints: [
        "Interactive laptop serving: heavy RGB transformers (`Timesformer` ~81.2% 6-class macro-F1 offline) and 2.9 GB local LLMs (`Qwen2.5-1.5B`) cannot fit responsive CPU latency targets.",
        "Crowd disambiguation: raw broadcast clips contain bowler, umpire, and non-striker—simple bounding-box heuristics pick the wrong person on non-CV sources (`57%–63%`).",
        "Five CricketVision technique targets (`head`, `shoulders`, `hands`, `hips`, `feet`) correlate at `r = 0.951–0.987`, causing standard regressors to collapse into echoing one global quality scalar.",
      ],
    },
    architecture: {
      summary:
        "Offline curation (`datasets/`) deduplicated 6 broadcast datasets into match-grouped splits (`StratifiedGroupKFold`, 0 group leaks); runtime (`app/pipeline.py`) orchestrates 10 stages via background job worker threads.",
      flow: [
        {
          stage: "01 · Broadcast Normalization & Batter Lock",
          tech: "YOLO11m + ByteTrack · YOLO11s (mAP50 0.810) · HGB (92.9%)",
          detail:
            "Normalizes to 480p (<= 10s), detects HSV camera cuts (`>0.5`), tracks people, and picks the striker via a 25-feature `HistGradientBoostingClassifier` (`92.9%` 5-fold CV vs 63% rules).",
        },
        {
          stage: "02 · Pose Sequence & Contact Anchoring",
          tech: "ViTPose-Base (17 joints) · Wrist-Speed Contact Window",
          detail:
            "Crops 12% zero-padded boxes (`PAD=0.12` without clamping), extracts 17 COCO joints, locates bat-ball contact peak from moving-avg wrist speed, and resamples `[contact-0.8s, contact+0.6s]` to `T=32` hip-centered frames.",
        },
        {
          stage: "03 · Calibrated Shot Classifier",
          tech: "2-Layer Pose LSTM (hidden=128) · Temperature T=1.3306",
          detail:
            "Classifies strokes across the 5 scored UI classes (`cut`, `defence`, `drive`, `flick_glance`, `pull_hook`), cutting softmax ECE from `0.0466` to `0.0153` and flagging `< 0.60` confidence as uncertain.",
        },
        {
          stage: "04 · Contrastive Scorer, Pitch CV & Coaching",
          tech: "Siamese GRU Residuals · Hough Crease CV · Rule Engine",
          detail:
            "Compares query `(32,51)` pose against 50 train exemplars to predict per-part residuals (`partial-rho 0.125`), calibrates 264 cm return creases (`20.0%` global yield), checks 5 biomechanics angles, and generates deterministic feedback.",
        },
      ],
    },
    decisions: [
      {
        title: "Pose LSTM + Contrastive GRU Served vs. Timesformer Offline",
        context:
          "Fine-tuned `Timesformer + contact_residual` achieved `0.8117 ± 0.0039` 3-seed macro-F1 on 6 classes (`14,446` clips), whereas the 2-layer Pose LSTM scored `0.785 ± 0.006` across all 8 classes (`0.878` calibrated at `0.60` threshold on 5 classes).",
        decision:
          "Served the lightweight `(32, 51)` Pose LSTM (`lstm.pt`) + Siamese GRU in `app/pipeline.py` so inference completes smoothly on CPU (~14.1s median per clip) while documenting Timesformer cleanly as the offline video baseline.",
        impact:
          "Delivered sub-15s interactive inference and honest confidence abstention (`ECE 0.0153`) without requiring a GPU server.",
      },
      {
        title: "Contrastive Residual Scoring to Break Collinearity",
        context:
          "`VAERegressor` hit `0.601` raw Spearman but near-zero partial correlation against overall score (`partial-rho 0.0188`, prediction `PC1 = 1.000`)—simply repeating the same score across every joint group.",
        decision:
          "Trained a Siamese Contrastive GRU (`ContrastiveScorer`) predicting residual deltas (`part - overall`) against 10 exemplar clips per stroke (`50` total), isolating whether hands/feet deviate above or below the overall clip average.",
        impact:
          "Lifted part-specific `partial-rho` from `0.019` to `0.1254` locally (`0.137` seed-2 Kaggle); 2,000-resample paired bootstrap confirms significance (`95% CI [+0.049, +0.165]`, `2000/2000` positive).",
      },
      {
        title: "Dropping Qwen2.5-1.5B Coaching + Bounding Box Zero-Padding",
        context:
          "Edge-clamped ViTPose crops squashed batter limbs (`10,271` affected clips), while a local 2.9 GB `Qwen2.5-1.5B` pass doubled clip latency (`28.2s`) while adding ungrounded LLM prose.",
        decision:
          "Switched ViTPose crops to true off-frame zero-padding (`97%` paired win rate) and replaced the LLM with deterministic templates tied exclusively to `>= 15`-percentile part spread and 5 contact checkpoints (`front_elbow rho = -0.182, p = 3.2e-37`).",
        impact:
          "Cut median processing time cleanly in half (`28.2s -> 14.1s`) and eliminated speculative coaching commentary.",
      },
    ],
    benchmarks: {
      title: "Classifier, Scorer & Pipeline Verification Benchmarks",
      caption:
        "All numbers read directly from `models/shot_classifier/summary.json`, `app/calibration.json`, `models/significance_test.py`, and `app/runtime/smoke_20261030.json`.",
      headers: ["Track / Experiment", "Pool / Split", "Primary Metric", "Contrast / Reliability Check"],
      rows: [
        ["Pose LSTM (Served 8-shot)", "15,380 (n_test=2,109)", "78.5% ± 0.6% Acc", "Macro-F1 0.785 ± 0.009 (3 seeds)"],
        ["Pose LSTM (Served 5-shot Cal)", "n_test=1,644", "81.9% Acc · 0.0153 ECE", "87.83% acc @ 83.94% coverage (conf >= 0.60)"],
        ["Timesformer + contact_residual", "14,446 (6-class, offline)", "0.8117 ± 0.0039 F1", "+0.0070 over plain Timesformer (0.8047 F1)"],
        ["Contrastive GRU (Served Scorer)", "n_test=496", "0.580 Spearman · 0.125 ρ", "Boot CI [+0.049, +0.165] vs VAE (0.019 ρ)"],
        ["Batter Finder (25-feat HGB)", "9,004 clips · 6 sources", "92.9% 5-fold Top-1", "vs 63% center / 57% size heuristics"],
        ["End-to-End Smoke Run (Template)", "48 demo clips", "75.0% E2E Top-1", "14.1 s median runtime (vs 28.2 s w/ Qwen)"],
      ],
    },
    challenges: [
      {
        title: "Cross-Source Duplicate Leakage & Label Decoding Bugs",
        symptom:
          "Early splits looked unrealistically high (`>90%`) and `CricketVision` appeared to contain no valid stroke breakdown across 183 files.",
        rootCause:
          "`cricshot10` leaked 74 duplicate clusters across its own train/val/test folders, `CricketVision` mirrored 1,156 strokes across annotator folders (`Spearman 0.98`), and CricketVision shifted 7-option StrokeType encodings.",
        fix:
          "Engineered two-stage 5fps perceptual hashing (64-bit LSH -> 256-bit aligned check) removing 1,612 duplicates across 24,032 clips and patched the StrokeType parser before freezing match-grouped splits (`0` leaks).",
      },
      {
        title: "70 GB OOM, Half-Precision Gradient Skips & Domain Shift",
        symptom:
          "Pre-caching video tensors hit ~70 GB RAM OOM; fp16 GradScaler skipped optimizer steps silently; and a ResNet18 Bat U-Net (`Dice 0.83`) failed completely on broadcast footage.",
        rootCause:
          "Storing decoded clips eagerly blows memory, raw unclipped grads overflow fp16, and the Kaggle bat segmentation set consisted mostly of clean e-commerce product shots (`0.04–0.10` max conf on match frames).",
        fix:
          "Moved Timesformer training to lazy decoding + `precheck_clips()`, dropped dead U-Net masking, and grounded stride/swing measurements in classical HSV crease calibration (`20.0%` calibrated across 22,420 clips).",
      },
    ],
    limitations: [
      "Normalised `[0, 1]` resampling to `T=32` discards raw swing duration (`0.1s–1.44s`), and late-contact clips that cut off follow-through degrade pose stability.",
      "Mirrored left/right-handed test-time augmentation flipped accuracy sign upon retraining and was retracted; UI scoring restricts to 5 strokes with CricketVision labels (`lofted`/`scoop`/`sweep` lack scored exemplars).",
    ],
    takeaway:
      "Data hygiene and honest ablations mattered more than swapping architectures: removing 1,612 leaked clips, proving PC1 = 97.5% label collinearity before claiming part-level precision, and shipping a 14.1s CPU LSTM beat serving an unverified heavy transformer.",
  },
  {
    id: "vayu",
    index: "02",
    kind: "Deployed Web App",
    title: "Vayu: Satellite-Fused Delhi AQI Forecasting Across 5 Models & Regions",
    byline: "Google Earth Engine + Open-Meteo regional ensemble, Flask dashboard & Gemini AirChat",
    role: "ML Pipeline & Deployment Engineer",
    heroMetrics: [
      { value: "0.675", label: "Peak Regional R²", detail: "Central Delhi CatBoost (MAE 15.66)" },
      { value: "33", label: "Engineered Features", detail: "11 weather/cal · 9 lags · 9 rolling · 4 GEE bands" },
      { value: "16.2k", label: "Rows Per Region", detail: "2-hourly cadence (2023-01 to 2026-11 across 5 zones)" },
      { value: "25", label: "Trained Models", detail: "5 algos × 5 Delhi zones (Cat · LGB · XGB · RF · GRU)" },
    ],
    problem: {
      summary:
        "City-wide AQI dashboards mask sharp local variance across Delhi and break down when cloud gaps or satellite outliers hit neural forecasters. Vayu fuses Google Earth Engine atmospheric columns (MODIS AOD and Sentinel-5P gases) with Open-Meteo meteorology at a 2-hourly cadence across five Delhi regions, benchmarking four tree ensembles alongside a sequence GRU.",
      constraints: [
        "Regional satellite reading spikes (peaks near 11,500 vs ~4,000 in neighboring districts) destabilized `StandardScaler` means/variances and collapsed GRU predictions into negative R².",
        "400-tree / depth-14 Random Forest artifacts bloated to ~155 MB per region, busting deployment repository/container budgets.",
        "Render deploy failed out of the box on two hard binary conflicts: `tensorflow==2.21.0` needed Python 3.12 wheels and `protobuf>=6.31.1`, clashing with `google-generativeai`'s hard `<6.0` protobuf pin.",
      ],
    },
    architecture: {
      summary:
        "`scripts/update_data.py` merges daily 4 km GEE buffers onto 2-hourly Open-Meteo feeds; `ml/train.py` & `ml/predict.py` train/serve 25 models on `log1p(PM2.5)` inside Flask (`app.py`) with Chart.js & Gemini `2.5-flash` AirChat.",
      flow: [
        {
          stage: "01 · Satellite & Weather Ingestion",
          tech: "Google Earth Engine · MODIS MCD19A2 · Sentinel-5P L3 · Open-Meteo",
          detail:
            "Queries `AOD_055` (1 km) and `NO₂` / `CO` / `SO₂` column densities (3.5 km) over 4 km bounding boxes for `North`, `South`, `East`, `West`, `Central_Delhi`, joined onto 2-hourly weather & PM2.5 (`~15.5k–16.2k` rows/zone).",
        },
        {
          stage: "02 · 33-Feature Chronological Matrix",
          tech: "ml/preprocess.py · 85/15 Time Split · log1p Target",
          detail:
            "Builds 11 weather/seasonality features, 9 lags (`2h`, `12h`, `24h`, `48h`, `7d` PM2.5 + sat lags), 9 rolling 24h/72h windows, and 4 current satellite bands predicting `log1p(PM2.5_{t+1})`.",
        },
        {
          stage: "03 · Per-Region 5-Model Ensemble",
          tech: "CatBoost · LightGBM · XGBoost · Random Forest · TensorFlow GRU",
          detail:
            "Evaluates inverse-transformed `expm1` predictions (clipped `>= 0`) per region so `/dashboard` and `/aqi-range` automatically highlight each zone's lowest-MAE forecaster.",
        },
        {
          stage: "04 · Flask Serving, Pollutants & Gemini AirChat",
          tech: "Flask 3.1.3 · Chart.js 4.4.2 · google-genai (gemini-2.5-flash)",
          detail:
            "Serves `/dashboard`, multi-range `/aqi` analytics, interactive pollutant explainers (`/pollutants/<key>`), and `/airchat` grounded in live next-step and 12-hour forecast context.",
        },
      ],
    },
    decisions: [
      {
        title: "Switching GRU From StandardScaler to Clipped RobustScaler",
        context:
          "During Nov 2026 retraining, two Delhi zones produced negative held-out `R²` on the GRU (worse than predicting the regional mean) despite identical lag features.",
        decision:
          "Swapped `StandardScaler` for `RobustScaler()` fit on training splits + hard clipping `[-8, 8]`, shrank the network (`GRU(32)` -> `Dropout(0.25)` -> `Dense(16)` -> `Dense(1)`, `6,977` params), and enabled gradient clipping (`clipnorm=1.0`, `lr=5e-4`, 24-step `48h` lookback).",
        impact:
          "Recovered positive `R²` across every single Delhi zone (`0.460` South to `0.599` Central) cleanly without leaking test quantiles.",
      },
      {
        title: "Capping Random Forest Trees (150 × depth 10) for Deploy Viability",
        context:
          "Unbounded Random Forest pickles (400 trees, depth 14) reached ~155 MB per region (~775 MB for Delhi alone), slowing cold starts and exceeding free repo limits.",
        decision:
          "Pruned RF to `n_estimators=150, max_depth=10, min_samples_leaf=8`, preserving competitive accuracy (`R² 0.561–0.652`) alongside compact CatBoost/LightGBM/XGBoost artifacts.",
        impact:
          "Kept 101 `.pkl`/`.h5` artifacts lightweight and deployable on a single Render instance (`Procfile` timeout 120s).",
      },
      {
        title: "Migrating google-generativeai -> google-genai & Pinning Python 3.12",
        context:
          "Local `.venv` succeeded because packages were installed incrementally, but clean Render builds failed with `ResolutionImpossible` (protobuf `<6.0` vs TF `>=6.31.1`) and missing Python 3.13 TF wheels.",
        decision:
          "Pinned `.python-version` to `3.12.13` (commit `eb5f499`) and migrated `app.py` to `google-genai==3.6.1` (`from google import genai`, `gemini-2.5-flash`, commit `d8456c6`).",
        impact:
          "Restored deterministic clean `pip install -r requirements.txt` builds without stripping either TensorFlow GRU serving or live AirChat.",
      },
    ],
    benchmarks: {
      title: "Held-Out Test Metrics Across All 5 Delhi Regions (Nov 2026)",
      caption:
        "Evaluated on chronological 15% test splits (`2,312` North rows / `2,427` rows elsewhere) on real PM2.5 / Indian AQI sub-index scale via `expm1` inverse transform (`saved_models/*_metrics.pkl`).",
      headers: ["Delhi Region", "Best Model (by MAE)", "Best R² / MAE / RMSE", "All 5 Model R² Range (Cat · LGB · XGB · RF · GRU)"],
      rows: [
        ["Central Delhi", "CatBoost", "0.675 · 15.66 · 22.35", "0.675 · 0.674 · 0.657 · 0.647 · 0.599"],
        ["West Delhi", "LightGBM", "0.668 · 16.70 · 24.33", "0.658 · 0.668 · 0.650 · 0.645 · 0.566"],
        ["North Delhi", "CatBoost", "0.667 · 16.14 · 23.00", "0.667 · 0.661 · 0.638 · 0.652 · 0.573"],
        ["East Delhi", "LightGBM", "0.661 · 15.82 · 22.83", "0.656 · 0.661 · 0.647 · 0.640 · 0.554"],
        ["South Delhi", "XGBoost", "0.585 · 25.83 · 40.37", "0.584 · 0.578 · 0.585 · 0.561 · 0.460"],
      ],
    },
    challenges: [
      {
        title: "Target Transform Honesty (`log1p` vs. Original AQI Units)",
        symptom:
          "Legacy Apr 2026 `lgbm_metrics.pkl` showed inflated `R² = 0.9437, MAE = 0.155` measured directly in log space, misleading error magnitude.",
        rootCause:
          "Evaluating loss on `log1p(PM2.5)` masks heavy tail spike errors during severe Delhi pollution episodes (`>300–400 AQI`).",
        fix:
          "Updated `eval_log_preds` in `ml/train.py` to apply `np.expm1` (clipped `>= 0`) before computing RMSE, MAE, and R² so metrics reflect real air-quality units.",
      },
      {
        title: "Clean Install Dependency Divergence vs. Local Venv",
        symptom:
          "Local Flask dev server ran cleanly while Render failed on package resolution and Python runtime wheel availability.",
        rootCause:
          "Sequential local `pip install` left satisfied pins that fresh dependency resolution rejected when `google-ai-generativelanguage` collided with `tensorflow==2.21.0`.",
        fix:
          "Pruned `requirements.txt` to 14 pinned deploy packages, pinned `.python-version` to `3.12.13`, and migrated Gemini calls to `google-genai==3.6.1`.",
      },
    ],
    limitations: [
      "`APScheduler` 2-hourly GEE refresh sits inside `if __name__ == '__main__':`, so `gunicorn app:app` workers on Render serve pre-synced CSV rows without spawning the background scheduler.",
      "`aqi_show.html` compares the four tree ensembles (`xgb`, `lgb`, `cat`, `rf`), leaving `GRU` visible in `/dashboard` and `/aqi-range`, while `/aqi-range` & date queries slice `last_6` unclipped steps rather than training's full 24-step clipped window.",
    ],
    takeaway:
      "A negative-R² neural net is usually a scaling bug wearing an architecture mask—fixing outlier normalization and evaluating on inverse-transformed real units mattered more than stacking deeper layers.",
  },
  {
    id: "examen",
    index: "03",
    kind: "Local Research Platform",
    title: "Examen: LangGraph Study Agent & Concurrent Research Pipeline over MCP",
    byline: "Dual-agent RAG tutor, ChromaDB HTTP daemon & 3 stdio MCP tool servers",
    role: "Full-Stack & Multi-Agent Systems Engineer",
    heroMetrics: [
      { value: "3", label: "Stdio MCP Servers", detail: "notes-server · quiz-server · youtube-server" },
      { value: "4", label: "LLM Router Tiers", detail: "Groq free + Gemini Flash + OpenRouter research" },
      { value: "4× / 12+", label: "Rerank Overfetch", detail: "all-MiniLM-L6-v2 -> ms-marco-MiniLM-L-6-v2" },
      { value: "< 0.35", label: "Web Fallback Gate", detail: "Tavily + Jina Reader + DDG when RAG misses" },
    ],
    problem: {
      summary:
        "Most 'PDF chat' tools flatten textbooks into naive summaries or hallucinate citations when uploaded notes lack an answer. Examen separates faithful document tutoring from open-web synthesis into two specialized flows: a LangGraph Study Agent that teaches uploaded PDFs section-by-section over isolated MCP tool servers, and a multi-stage Research Agent that runs parallel web discovery, critic verification, and cited report revision.",
      constraints: [
        "Separating FastAPI uploads from stdio MCP tool subprocesses broke single-process Chroma (`PersistentClient` kept stale in-memory HNSW indexes across processes).",
        "Blocking synchronous embedding, retrieval, and outline calls on FastAPI's event loop stalled concurrent `4000 ms` Research Agent polling requests.",
        "Rate limits across Groq (`413` payload limits masked with `'rate_limit_exceeded'` codes vs `429` bursts) and OpenRouter credits required strict per-mode tier isolation.",
      ],
    },
    architecture: {
      summary:
        "React 19 Vite SPA + FastAPI (`api/server.py`) orchestrating a shared ChromaDB HTTP server (`127.0.0.1:8001`), 3 MCP child processes (`mcp.client.stdio`), a LangGraph router, and a `ThreadPoolExecutor` Research pipeline.",
      flow: [
        {
          stage: "01 · Ingestion & Shared Vector Daemon",
          tech: "pdfplumber · RecursiveCharacterTextSplitter(500, 50) · Chroma HttpClient",
          detail:
            "Extracts PDFs/YouTube transcripts into 384-dim `all-MiniLM-L6-v2` embeddings, clears prior chunks per source (`where={'source': src}`), and builds atomic JSON outlines (`doc_store.py`).",
        },
        {
          stage: "02 · Dense + Cross-Encoder Retrieval",
          tech: "retrieval/query.py · ms-marco-MiniLM-L-6-v2",
          detail:
            "Overfetches `max(k * 4, 12)` cosine candidates (e.g. `16` for `k=4`), reranks locally with `CrossEncoder`, and triggers Tavily + Jina Reader (`r.jina.ai`) web ingestion if max cosine `< 0.35`.",
        },
        {
          stage: "03 · LangGraph Study Router + MCP",
          tech: "LangGraph · notes / quiz / youtube FastMCP",
          detail:
            "`planner_node` (last 6 turns, `fast` tier) classifies `answer_question`, `generate_quiz`, `generate_flashcards`, `find_tutorial` (`yt-dlp`), or `general_chat` and dispatches over JSON-RPC stdio sessions.",
        },
        {
          stage: "04 · Concurrent 6-Role Research Agent",
          tech: "ThreadPoolExecutor · Tavily · Analyst -> Writer -> Editor",
          detail:
            "Planner generates up to 6 sub-questions -> parallel 3-angle search + Researcher + Critic retry loop (`MAX_RETRIES=2`) -> Analyst synthesis -> Writer/Editor Markdown report with deterministic numbered citations.",
        },
      ],
    },
    decisions: [
      {
        title: "Shared ChromaDB HTTP Daemon Instead of PersistentClient",
        context:
          "FastAPI writes uploaded PDFs in the parent process while `notes_server` and `quiz_server` query collections inside separate OS MCP subprocesses.",
        decision:
          "Launched a standalone Chroma HTTP server (`scripts/start.sh`, `127.0.0.1:8001`) queried via `chromadb.HttpClient` and idempotent `where={'source': src}` cleanups before upserting.",
        impact:
          "Eliminated stale HNSW snapshots across worker processes and prevented phantom chunks when re-uploading shortened documents.",
      },
      {
        title: "LangGraph + MCP for Study vs. ThreadPoolExecutor for Research",
        context:
          "Coupling Study tools (notes, quizzes, YouTube playlists) directly inside one monolithic agent bloated prompts and mixed open web noise into textbook study.",
        decision:
          "Isolated interactive tutoring behind a 5-intent LangGraph router calling stateless FastMCP stdio tools, while giving deep Research its own thread-pooled `Planner -> [Researcher <-> Critic] -> Analyst -> Writer -> Editor` loop.",
        impact:
          "Adding a new study capability (`youtube_server` playlist roadmaps) needed zero edits to the core agent reasoning loop, and up to 6 sub-questions execute concurrently.",
      },
      {
        title: "Tiered Free-Quota Protection & 413 vs. 429 Routing",
        context:
          "Sharing paid OpenRouter keys with everyday study chat risks draining research credits, while Groq sometimes sends `413` oversized-context errors with `'rate_limit_exceeded'` in the body.",
        decision:
          "Split `llm/router.py` into `quality` (`gpt-oss-120b`/`llama-3.3-70b`/`gemini-2.5-flash`), `fast` (`llama-3.1-8b`), and OpenRouter `research_*` chains, checking `_TOO_LARGE_HINTS` before `_is_rate_limit`.",
        impact:
          "Prevented useless backoff retries on context-overflow responses, isolated thread-safe `_dead_models` pruning, and capped sleep waits (`<= 30s`).",
      },
    ],
    benchmarks: {
      title: "Model Routing Tiers, Retrieval Parameters & Tool Stack",
      caption:
        "Configuration verified across `llm/router.py`, `ingestion/`, `retrieval/`, and `research_agent/orchestrator.py`.",
      headers: ["Subsystem", "Configured Models / Parameters", "Concurrency / Guardrail"],
      rows: [
        ["Study Quality Tier", "groq:gpt-oss-120b → llama-3.3-70b → gemini-2.5-flash", "3 max rounds · thread-safe dead-model pruning"],
        ["Study Fast Tier", "groq:llama-3.1-8b-instant → gemini-2.5-flash", "Intent classification + standalone question rewrite"],
        ["Research Quality Tier", "openrouter:gemini-2.5-flash → nemotron-550b → gemma-4-31b", "Planner, Researcher, Analyst, Writer, Editor"],
        ["Dense + Rerank", "all-MiniLM-L6-v2 (384d) + ms-marco-MiniLM-L-6-v2", "500-char chunks (50 overlap) · 4× / min 12 overfetch"],
        ["Research Fan-Out", "Tavily advanced + Jina Reader + DDGS", "≤ 6 sub-questions · 3 angles · max 9 sources · 2 critic retries"],
      ],
    },
    challenges: [
      {
        title: "Event Loop Starvation & Browser localStorage Overflow",
        symptom:
          "Large PDF ingestion froze concurrent Research polling, and saving verbose web research sessions (~264 KB/session) blew Chrome's 5 MB `localStorage` limit.",
        rootCause:
          "CPU-bound MiniLM embeddings ran inline in `async` endpoints, while Research polling returned full raw `search_results` blobs.",
        fix:
          "Offloaded `/upload`, `answer_question_node`, and `/study/chat` to worker threads via `anyio.to_thread.run_sync`, stripped `search_results` in `get_session` deep-copies, and added 75% LRU eviction (`persistList`) in `App.jsx`.",
      },
      {
        title: "Malformed Model JSON & Reasoning `<think>` Leaks",
        symptom:
          "Open-weight reasoning models wrapped JSON payloads inside `<think>` tags, code fences, trailing commas, or doubled `{\"{\"` braces.",
        rootCause:
          "Structured outputs across heterogeneous free providers lack universal strict schema enforcement.",
        fix:
          "Added deterministic sanitization in `research_agent/json_utils.py::extract_json` (strip reasoning tags, balance braces, fix trailing commas) and `Agent` keyword fallback on planner parse failures.",
      },
    ],
    limitations: [
      "`POST /study/teach` still invokes synchronous `retrieve` and `complete_prompt` calls directly on the asyncio event loop (unlike `/upload` and `/study/chat`), and sessions/outline status live in process memory (`sessions`, `research._sessions`).",
      "Chunking operates page-wise (`500` chars) with structure-aware outlines saved alongside in `doc_store` JSON; `tests/test_llm.py` imports a legacy `build_grounded_prompt` symbol after `prompt_builder.py` renamed it to `build_prompt`.",
    ],
    takeaway:
      "Multi-agent reliability comes less from clever prompts than boring infrastructure: running one shared Chroma HTTP daemon for multi-process MCP tools, isolating quota tiers, and stripping heavy raw context blobs before UI persistence.",
  },
  {
    id: "resumeforge",
    index: "04",
    kind: "Deployed Web App",
    title: "ResumeForge AI: Separating Diagnosis From Rewriting to Kill Hallucinations",
    byline: "Two-stage LLM resume evaluator & targeted bullet rewriter",
    role: "Prompt Pipeline & Evaluation Lead",
    heroMetrics: [
      { value: "0 / 13", label: "Fabricated Metrics", detail: "Down from 9–13 in single-prompt baselines" },
      { value: "100 pt", label: "5-Axis Rubric", detail: "40 Skills · 25 Projects · 15 Impact · 10 KW · 10 Struct" },
      { value: "4", label: "Model Fallback Chain", detail: "Groq gpt-oss-120b → Qwen3.8 → Gemini Flash Lite / 2.5" },
      { value: "6.1–36s", label: "Model Bakeoff Latency", detail: "Measured across 4 models on 13 eval cases" },
    ],
    problem: {
      summary:
        "Most AI resume tools rewrite an entire CV from a single prompt—introducing fake numbers (`'improved latency by 45%'`) and diluting bullets that were already strong. ResumeForge AI treats resume critique and rewriting as separate state transitions: first audit literally against the job description, then rewrite only the specific lines flagged as weak.",
      constraints: [
        "Zero invented metrics: rewrites may pull numbers only from elsewhere in the source resume—never extrapolate impact.",
        "Free-tier API resilience: single providers frequently hit HTTP 429 or `RESOURCE_EXHAUSTED` token-per-minute limits (e.g., Groq 8,000 TPM cap).",
        "Strict PDF boundary: `resume_io.py` must reject encrypted/image-only PDFs gracefully and operate within a 5-page / 5 MB ceiling.",
      ],
    },
    architecture: {
      summary:
        "Modular Python backend (`code/resumeforge.py`, `prompt_loader.py`, `resume_io.py`) serving a two-page Streamlit frontend (`app.py`, `ui.py`) backed by versioned prompt files (`prompts/v1`–`final`).",
      flow: [
        {
          stage: "01 · Input & PDF Extraction",
          tech: "code/resume_io.py · pypdf · st.file_uploader",
          detail:
            "Extracts up to `MAX_PAGES = 5` text pages (`PdfReader`), rejects encrypted or scanned image PDFs (`ResumeReadError`), or accepts raw pasted text + JD strings.",
        },
        {
          stage: "02 · P1: Zero-Shot JD Gap Diagnosis",
          tech: "prompts/final/P1_gap_analysis.txt · temp=0.0",
          detail:
            "Evaluates literal skill overlap across the 5 weighted rubric dimensions (`40 + 25 + 15 + 10 + 10`), quotes exact JD evidence for gaps, and outputs verbatim `weak_bullet_ids`. Short-circuits P2 on invalid input or zero weak lines.",
        },
        {
          stage: "03 · P2: Few-Shot Targeted Bullet Rewriter",
          tech: "prompts/final/P2_bullet_rewrite.txt · temp=0.2",
          detail:
            "Receives `target_role`, full resume text for grounding, and ONLY `weak_bullet_ids`—rewriting flagged lines (<= 30 words each, Action–Method–Result) with `added_metric` & `why_better` explanations.",
        },
        {
          stage: "04 · Multi-Provider Quota Failover",
          tech: "groq · google-genai · DEFAULT_MODEL_CHAIN",
          detail:
            "`_call()` walks `groq:openai/gpt-oss-120b` → `groq:qwen/qwen3.8-27b` → `gemini:models/gemini-3.1-flash-lite` → `gemini:gemini-2.5-flash` across comma-separated API keys whenever HTTP 429 / quota errors trigger.",
        },
      ],
    },
    decisions: [
      {
        title: "Splitting Diagnosis (P1) From Rewriting (P2)",
        context:
          "Single-prompt `v1` and `v2` versions consistently invented metrics while scoring and rewriting simultaneously, even after adding a rubric and dropping temperature to 0.",
        decision:
          "Isolated diagnostic scoring in `P1` (explicitly forbidden from rewriting prose) and gated `P2` exclusively on `P1.weak_bullet_ids` with two grounded few-shot examples.",
        impact:
          "Eliminated metric fabrication on identical 5-run tests (`openai/gpt-oss-120b`: 9 in `v1` -> 13 in `v2` -> 0 in `v3`; reproduced identically on `gemini-3.1-flash-lite`: 6 -> 10 -> 0).",
      },
      {
        title: "Selective Weak-Line Rewriting vs. Whole-Resume Generation",
        context:
          "Rewriting a full resume introduces layout loss and gratuitous edits to already quantified experience bullets.",
        decision:
          "`review()` invokes `run_p2` only on bullets flagged in `weak_bullet_ids` (`if not weak_bullets: return {'rewrites': []}`), leaving strong bullets untouched and showing side-by-side cards.",
        impact:
          "Bounded output length (`<= 30` words/bullet), preserved candidate voice, and cut token consumption under tight free-tier TPM limits.",
      },
      {
        title: "Cross-Provider Chain With Quota-Only Fallback",
        context:
          "Silently retrying malformed JSON or auth failures hides bugs, while a single Groq or Gemini key saturates fast under live testing.",
        decision:
          "`_call()` retries across models and keys strictly when `_is_quota_error` detects `'429'`, `'RESOURCE_EXHAUSTED'`, or `'rate_limit'`, raising config/parse failures immediately.",
        impact:
          "Kept live Streamlit demos online across rate limits while exposing `AllQuotaExhausted` clearly in the UI status banner.",
      },
    ],
    benchmarks: {
      title: "Prompt Iteration & 4-Model Bakeoff (13 Evaluation Cases)",
      caption:
        "Measured across `code/compare_versions.py` (5 runs on identical input) and `code/bench_models.py` (`test-data/inputs/cases.json`: 8 Normal, 3 Edge, 2 Invalid).",
      headers: ["Model / Stage", "Valid JSON", "Fabricated Metrics", "Avg Latency", "Score Separation / Notes"],
      rows: [
        ["v1 (Single Prompt · gpt-oss-120b)", "5 / 5", "9 (across 5 runs)", "—", "Score range 40–45 (SD 2.0)"],
        ["v2 (+ Rubric JSON · gpt-oss-120b)", "5 / 5", "13 (across 5 runs)", "—", "Score range 48–61 (SD 5.5)"],
        ["v3 / Final (P1+P2 · gpt-oss-120b)", "13 / 13 evals", "0 (all 13 cases)", "16.6 s", "12/13 Pass · Separation 70.7 · 2/2 Invalid refused"],
        ["qwen/qwen3.8-27b (Groq)", "13 / 13 evals", "0", "36.0 s", "Separation 73.2 · One-line resume score: 25"],
        ["gemini-3.1-flash-lite", "13 / 13 evals", "0", "6.1 s", "Separation 67.0 · Fastest model; higher weak-score (35)"],
        ["openai/gpt-oss-20b (Groq)", "13 / 13 evals", "0", "19.0 s", "Separation 57.0 · One-line resume score: 15"],
      ],
    },
    challenges: [
      {
        title: "Rubric Calibration & Non-Deterministic Temp=0 Scoring",
        symptom:
          "Even at `temperature=0.0`, identical inputs across 5 runs produced an 18-point spread (52–70, SD 6.1) on `gpt-oss-120b`, and Case 7 (trivial CLI to-do + LeetCode) scored 84 (`25/25` project evidence).",
        rootCause:
          "Remote MoE inference endpoints aren't bitwise-deterministic, and P1 summed rubric axes without a structural project-complexity anchor.",
        fix:
          "Documented calibrated eval failure verdicts in `test-data/manual-verdicts.json` alongside a 4-model benchmark (`bench_models.py`), rather than inflating synthetic pass rates.",
      },
      {
        title: "Streamlit Cloud Secret Ordering & Custom Sidebar Hiding",
        symptom:
          "Accessing `st.secrets` before `st.set_page_config()` crashes Streamlit Cloud, while the default sidebar clashed with the focused two-page flow.",
        rootCause:
          "Streamlit requires page config as the first UI call and provides limited native theming if `.streamlit/config.toml` sits inside `code/`.",
        fix:
          "Deferred `st.secrets -> os.environ` injection strictly until after `st.set_page_config()` and injected custom CSS in `ui.py` hiding `[data-testid='stSidebar']` while keeping `?preview=1` fixture loading.",
      },
    ],
    limitations: [
      "`fabricated_metrics()` regex validation exists in offline evaluation scripts (`run_tests.py`, `bench_models.py`) rather than enforcing runtime blocking or `match_score === sum(breakdown)` recomputation inside `resumeforge.py`.",
      "Pasting a custom API key in the UI updates `os.environ` process-wide rather than session-only, uploaded PDFs re-extract over manual textarea edits on rerun, and export outputs side-by-side HTML cards rather than downloadable DOCX/PDF files.",
    ],
    takeaway:
      "Prompt structure beats prompt adjectives: splitting evaluation from generation at the pipeline boundary eliminated hallucinations far more reliably than adding stricter 'do not lie' warnings inside a single prompt.",
  },
  {
    id: "basecase",
    index: "05",
    kind: "Deployed Web App",
    title: "BaseCase: Curated DSA Roadmap & Verified Telemetry",
    byline: "Full-stack DSA roadmap with verified multi-platform progress tracking",
    role: "Full-Stack Engineer",
    heroMetrics: [
      { value: "669", label: "Curated Problems", detail: "559 LeetCode · 110 CodeChef" },
      { value: "26", label: "Roadmap Topics", detail: "13 standalone + Graphs (5) + DP (8)" },
      { value: "5", label: "Postgres Tables", detail: "Drizzle ORM over Supabase Postgres" },
      { value: "bom1", label: "Co-Located Edge", detail: "Mumbai compute + ap-south-1 DB" },
    ],
    problem: {
      summary:
        "Competitive programming clubs share the same failure mode: students jump between random LeetCode tags without a dependency order, and club leads have no trustworthy view of consistent effort across LeetCode and CodeChef. BaseCase organizes 669 problems into a staged progression—from Arrays & Hashing through 8 Dynamic Programming sub-topics—while proving handle ownership and accumulating daily telemetry despite restrictive public platform APIs.",
      constraints: [
        "LeetCode's public GraphQL endpoint (`recentAcSubmissionList`) caps visible accepted history at the 20 most recent submissions per sync.",
        "CodeChef blocks automated `/status` scraping (HTTP 403), exposes no per-day submission calendar, and omits practice solves from HTML profile badges.",
        "Free-tier serverless execution on Vercel requires single-connection pooling discipline so concurrent traffic does not exhaust Postgres pooler slots.",
      ],
    },
    architecture: {
      summary:
        "Next.js 16 App Router (`proxy.ts` JWT validation + `@supabase/ssr` Google OAuth) paired with `postgres-js` and Drizzle ORM talking directly to Mumbai-hosted Supabase Postgres over transaction pooling.",
      flow: [
        {
          stage: "01 · Auth & Session Boundary",
          tech: "Next.js 16 src/proxy.ts · @supabase/ssr · DAL",
          detail:
            "Every request passes `updateSession` (`supabase.auth.getClaims()`), gating private routes (`/topics`, `/dashboard`) in both `proxy.ts` and `requireUser()` while leaving `/`, `/blog`, and `/api/cron` reachable.",
        },
        {
          stage: "02 · Seeded Roadmap & Concept Corpus",
          tech: "Drizzle ORM · scripts/seed.ts · TOPIC_CONCEPTS",
          detail:
            "`topics` and `problems` hold 669 problems (`141 Easy · 386 Medium · 142 Hard`) ordered across 26 slugs alongside 26 handwritten pattern guides (`TOPIC_CONCEPTS`) collapsed into 15 UI roadmap slots.",
        },
        {
          stage: "03 · Handle Verification & Platform Scrapers",
          tech: "LeetCode GraphQL · Cheerio · AbortSignal.timeout(10s)",
          detail:
            "`/api/verify` issues a deterministic `dsaclub-<6chars>` token verified against LeetCode `aboutMe` or CodeChef display `Name` before any read or sync persists under `solved_problems`.",
        },
        {
          stage: "04 · Forward-Only Sync & Cron Snapshots",
          tech: "Vercel Cron (0 2 * * *) · codechef_snapshots",
          detail:
            "Daily `02:00 UTC` cron snapshots CodeChef `totalSolved` & ratings in `bom1`, while `/api/solved` merges visible ACs (`onConflictDoNothing`), normalized CodeChef titles, and client `useCheckedProblems` state.",
        },
      ],
    },
    decisions: [
      {
        title: "Drizzle ORM + postgres-js directly instead of supabase-js",
        context:
          "Reachability via `supabase-js` hides SQL query plans and pushes aggregation logic into stringly-typed `.from().select()` chains across relational joins.",
        decision:
          "Used `@supabase/ssr` strictly for OAuth/session JWTs, and routed all data access through typed Drizzle queries (`src/db/schema.ts`) over `postgres-js` with explicit DAL ownership checks (`requireUser` / `getAuthenticatedUser`).",
        impact:
          "Enforced unique composite constraints (`username_snapshot_date_unique`, `solved_handle_platform_ref_unique`, `handle_verification_user_platform_handle_unique`) cleanly in schema and eliminated client SDK query overhead.",
      },
      {
        title: "Splitting Transaction (6543) vs. Session (5432) Poolers",
        context:
          "Default `postgres-js` pools exhaust Supabase connection limits under serverless fan-out, whereas `drizzle-kit` schema introspection hangs behind PgBouncer transaction pooling.",
        decision:
          "Runtime `src/db/index.ts` binds `DATABASE_URL` on port `6543` with `prepare: false`, `max: process.env.VERCEL ? 1 : 10`, `idle_timeout: 20`, and `max_lifetime: 1800`; `drizzle.config.ts` prefers `MIGRATIONS_DATABASE_URL` (port `5432`).",
        impact:
          "Stopped `read ETIMEDOUT` socket drops after idle periods and co-located compute to `bom1` alongside `ap-south-1` database storage (`vercel.json`).",
      },
      {
        title: "Handle Ownership Challenges + Forward-Only History",
        context:
          "Without ownership verification, anyone could enter another student's handle and scrape/pollute their roadmap state; meanwhile platform APIs hide older solves.",
        decision:
          "Implemented `/api/verify` token challenge in bio/display name and combined append-only `solved_problems`, daily `codechef_snapshots` heatmap deltas, and manual `useSyncExternalStore` checkboxes.",
        impact:
          "Secured per-user telemetry without storing platform credentials and preserved solved progress beyond LeetCode's 20-submission API rolling window.",
      },
    ],
    benchmarks: {
      title: "Production Schema, Content Distribution & Sync Surface",
      caption:
        "Exact entity counts and runtime configuration verified across `src/db/schema.ts`, `scripts/seed-data.ts`, and `vercel.json`.",
      headers: ["Component / Slice", "Measured Scope", "Breakdown / Guardrail"],
      rows: [
        ["Curated Corpus", "669 Problems · 26 Topics", "559 LeetCode + 110 CodeChef (141 E / 386 M / 142 H)"],
        ["Graph & DP Split", "229 Grouped Problems", "Graphs: 5 sub-topics (96) · DP: 8 sub-topics (133)"],
        ["Roadmap Graph UI", "15 Slots -> 14 Nodes", "Combines bit-manipulation + math into single terminal node"],
        ["Serverless Pool", "max: 1 (Vercel) / 10 (local)", "port 6543 runtime · port 5432 migrations · 1800s recycle"],
        ["External Calls", "10,000 ms AbortSignal", "GraphQL + Cheerio scrapers time out cleanly at 10s"],
      ],
    },
    challenges: [
      {
        title: "SSR vs. Browser Hydration & SVG Float Drift",
        symptom:
          "Heatmap month headers (`Sep` in Node vs. `Sept` in Chromium) and SVG polyline lengths in `RoadmapTree` triggered React hydration warnings across V8 and Safari JSC.",
        rootCause:
          "Locale formatting differs between server ICU data and client browsers, while `Math.hypot` differed at deep decimal places across JS engines.",
        fix:
          "Replaced `toLocaleString` with a static `MONTH_LABELS` array, rounded `Math.hypot` to 3 decimals, replaced rAF with CSS `stroke-dashoffset` transitions, and portaled heatmap hover tooltips onto `document.body` outside `overflow-x-auto`.",
      },
      {
        title: "React 19 Compiler Purity in Countdown & Contest Views",
        symptom:
          "Calling `Date.now()` or accessing storage during component render violated React Compiler purity rules and caused stale contest sort order.",
        rootCause:
          "Countdown math and mounted checks executed directly inside render bodies instead of snapshot external stores.",
        fix:
          "Isolated countdown snapshots inside `src/lib/contests.ts` & `src/lib/activity.ts` and moved checked-state + mount status into `useSyncExternalStore` hooks.",
      },
    ],
    limitations: [
      "Legacy `CODECHEF_TOPIC_HINTS` keys (`graphs`, `dynamic-programming`) were not renamed after the 13-subtopic split, so 22 CodeChef problems across 5 sub-topics currently return empty hint arrays.",
      "`scripts/seed.ts` omits `topics.level`, keeping all 26 seeded rows at the default `beginner` (`Amateur`) enum tier; `/contests` relies on `src/proxy.ts` rather than calling `requireUser()` directly.",
    ],
    takeaway:
      "Using an ORM directly over Postgres pays off the moment connection pooling, composite uniqueness constraints, and ownership guarantees matter—while reliable multi-platform tracking comes from combining append-only snapshots with honest manual fallback where public APIs stop.",
  },
];
