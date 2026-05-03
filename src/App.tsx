import { useMemo, useRef, useState, type CSSProperties } from "react";
import { BRAND } from "./brand";

const APP_TITLE = "Ankr Multi-Chain Coverage Audit";
const APP_TAGLINE =
  "A 9 question audit that profiles your team's stack against Ankr's actual product surface (Web3 API on 70+ chains, Advanced API for indexed data, Scaling Services for rollup and sidechain creation, Staking Solutions, and the DePIN node network) and produces a Coverage Score, top product recommendations, and a Service Plan tier (Public, Freemium, Premium PAYG, Premium Deal, or Enterprise).";

type Question = { id: string; label: string; type: "pills"; options: string[] };

const Q: Question[] = [
  {
    id: "chains",
    label: "Which chains do you actively run on today?",
    type: "pills",
    options: [
      "Just Ethereum mainnet",
      "Ethereum + 1 to 2 L2s (Arbitrum, Optimism, Base)",
      "EVM mix across L1 + L2s (Polygon, BSC, Avalanche, Fantom)",
      "EVM + Solana",
      "EVM + non-EVM (Aptos, Sui, Tron, Bitcoin, Cosmos chains)",
      "10+ chains including testnets",
    ],
  },
  {
    id: "rpcReliability",
    label: "How would you describe your RPC reliability needs today?",
    type: "pills",
    options: [
      "Hobby project, public endpoints are fine",
      "Production reads, occasional retries are acceptable",
      "Production trading or fills, every block matters",
      "Multi region with strict SLA expectations",
      "Not sure, current provider handles it",
    ],
  },
  {
    id: "throughput",
    label: "What is your current peak request volume?",
    type: "pills",
    options: [
      "Under 30 req/sec (Public/Freemium fits)",
      "30 to 300 req/sec (Premium territory)",
      "300 to 1500 req/sec (Premium high tier)",
      "1500+ req/sec (Enterprise dedicated)",
      "Not measured yet",
    ],
  },
  {
    id: "indexing",
    label: "How does your team query indexed on-chain data today?",
    type: "pills",
    options: [
      "Polling RPC directly (eth_getLogs / Solana getSignatures loops)",
      "Hosted Subgraph on The Graph",
      "Custom in-house indexer over WebSocket",
      "We use a third-party Token/NFT API",
      "We do not need indexed data",
    ],
  },
  {
    id: "advancedAPI",
    label: "How heavily do you read NFT, token, or transaction history data?",
    type: "pills",
    options: [
      "Constantly (portfolio app, marketplace, gallery)",
      "Occasionally (user profile views, holdings)",
      "Cold paths only (analytics, dashboards)",
      "Building it now and looking for an API",
      "Not part of our product",
    ],
  },
  {
    id: "scaling",
    label: "Do you have a rollup, appchain, or sidechain on the roadmap?",
    type: "pills",
    options: [
      "Yes, evaluating Rollup-as-a-Service vendors now",
      "Yes, considering an appchain (Cosmos SDK or similar)",
      "Considering, but unsure if we need a separate chain",
      "We deploy contracts on existing L2s, no own chain planned",
      "Not relevant to us",
    ],
  },
  {
    id: "staking",
    label: "Do you offer staking, restaking, or LST integration in your product?",
    type: "pills",
    options: [
      "Yes, integrated liquid staking (ankrETH, lido, jito, etc.)",
      "Considering an LST integration to attract TVL",
      "Run validators in-house",
      "Custodial product where users earn yield",
      "Not part of our product",
    ],
  },
  {
    id: "geo",
    label: "What does your global traffic distribution look like?",
    type: "pills",
    options: [
      "Single region (US or EU)",
      "US + EU primarily",
      "US + EU + APAC, latency-sensitive everywhere",
      "Truly global, including LATAM and MEA",
      "Not sure yet",
    ],
  },
  {
    id: "spend",
    label: "Roughly what does your team spend on RPC and infra per month today?",
    type: "pills",
    options: [
      "$0 (public endpoints only)",
      "Under $200",
      "$200 to $1k",
      "$1k to $5k",
      "$5k to $20k",
      "$20k+ (enterprise)",
    ],
  },
];

type Answers = Record<string, string>;

// Higher = more value to consolidate on Ankr's surface
const RISK: Record<string, Record<string, number>> = {
  chains: {
    "Just Ethereum mainnet": 1,
    "Ethereum + 1 to 2 L2s (Arbitrum, Optimism, Base)": 1.6,
    "EVM mix across L1 + L2s (Polygon, BSC, Avalanche, Fantom)": 2.6,
    "EVM + Solana": 2.6,
    "EVM + non-EVM (Aptos, Sui, Tron, Bitcoin, Cosmos chains)": 3,
    "10+ chains including testnets": 3,
  },
  rpcReliability: {
    "Hobby project, public endpoints are fine": 0.4,
    "Production reads, occasional retries are acceptable": 1.5,
    "Production trading or fills, every block matters": 3,
    "Multi region with strict SLA expectations": 2.8,
    "Not sure, current provider handles it": 1.8,
  },
  throughput: {
    "Under 30 req/sec (Public/Freemium fits)": 0.6,
    "30 to 300 req/sec (Premium territory)": 1.8,
    "300 to 1500 req/sec (Premium high tier)": 2.6,
    "1500+ req/sec (Enterprise dedicated)": 3,
    "Not measured yet": 1.4,
  },
  indexing: {
    "Polling RPC directly (eth_getLogs / Solana getSignatures loops)": 3,
    "Hosted Subgraph on The Graph": 2.2,
    "Custom in-house indexer over WebSocket": 2,
    "We use a third-party Token/NFT API": 1.6,
    "We do not need indexed data": 0.5,
  },
  advancedAPI: {
    "Constantly (portfolio app, marketplace, gallery)": 3,
    "Occasionally (user profile views, holdings)": 1.6,
    "Cold paths only (analytics, dashboards)": 1,
    "Building it now and looking for an API": 2.6,
    "Not part of our product": 0.4,
  },
  scaling: {
    "Yes, evaluating Rollup-as-a-Service vendors now": 3,
    "Yes, considering an appchain (Cosmos SDK or similar)": 2.6,
    "Considering, but unsure if we need a separate chain": 1.6,
    "We deploy contracts on existing L2s, no own chain planned": 0.6,
    "Not relevant to us": 0.4,
  },
  staking: {
    "Yes, integrated liquid staking (ankrETH, lido, jito, etc.)": 2.6,
    "Considering an LST integration to attract TVL": 3,
    "Run validators in-house": 1.6,
    "Custodial product where users earn yield": 1.8,
    "Not part of our product": 0.4,
  },
  geo: {
    "Single region (US or EU)": 0.8,
    "US + EU primarily": 1.4,
    "US + EU + APAC, latency-sensitive everywhere": 2.8,
    "Truly global, including LATAM and MEA": 3,
    "Not sure yet": 1.2,
  },
  spend: {
    "$0 (public endpoints only)": 1.6,
    "Under $200": 1.6,
    "$200 to $1k": 1.6,
    "$1k to $5k": 1.4,
    "$5k to $20k": 1,
    "$20k+ (enterprise)": 0.6,
  },
};

const MAX_SCORE = 25;
function score(answers: Answers) {
  let s = 0;
  for (const q of Q) {
    const v = answers[q.id];
    if (!v) continue;
    s += RISK[q.id]?.[v] ?? 0;
  }
  return Math.min(100, Math.round((s / MAX_SCORE) * 100));
}

type Band = { label: string; color: string; tone: "good" | "warn" | "bad" };
function band(pct: number): Band {
  if (pct < 25) return { label: "Light fit, narrow needs", color: "var(--good)", tone: "good" };
  if (pct < 50) return { label: "Moderate fit, a few obvious wins", color: "var(--accent-2)", tone: "good" };
  if (pct < 70) return { label: "Strong fit across multiple Ankr products", color: "var(--accent)", tone: "warn" };
  return { label: "High fit, consolidation likely pays back fast", color: "var(--accent)", tone: "bad" };
}

function planRec(spend: string, throughput: string, pct: number): string {
  if (spend === "$0 (public endpoints only)" && throughput === "Under 30 req/sec (Public/Freemium fits)") {
    return "Public endpoints free up to Public rate limits. Move to Freemium (200M API credits/month) to unlock private endpoints when you start production.";
  }
  if (spend === "Under $200" || (spend === "$0 (public endpoints only)" && pct < 35)) {
    return "Freemium plan covers 200M API credits/month at no charge with Public-tier rate limits. Good starting point for early production.";
  }
  if (throughput === "1500+ req/sec (Enterprise dedicated)" || spend === "$20k+ (enterprise)") {
    return "Enterprise plan with dedicated nodes, custom SLAs, reserved throughput, and 80+ chains is the obvious fit at this volume.";
  }
  if (spend === "$5k to $20k" || throughput === "300 to 1500 req/sec (Premium high tier)") {
    return "Premium Deal (committed-spend annual contract) typically beats PAYG at this volume and unlocks 1500 req/sec, 55+ chains, 3 projects, and team accounts.";
  }
  return "Premium PAYG: pay per API credit (e.g. Solana methods at $0.00005 per credit, Beacon at $0.00007). Private endpoints, multi-project stats, and team accounts included.";
}

function topProducts(answers: Answers): Array<{ name: string; why: string }> {
  const recs: Array<{ name: string; why: string; weight: number }> = [];

  // Web3 API (RPC) - always relevant
  const rpcWeight =
    (RISK.rpcReliability[answers.rpcReliability] ?? 0) +
    (RISK.chains[answers.chains] ?? 0) +
    (RISK.geo[answers.geo] ?? 0);
  recs.push({
    name: "Web3 API (RPC over HTTPS + WSS)",
    why: `Ankr's DePIN of bare-metal nodes across 30+ global regions serves 8B daily RPC requests with 56ms avg response and 99.99% uptime. Your chain footprint (${answers.chains}) and reliability needs (${answers.rpcReliability}) make this the foundation.`,
    weight: rpcWeight,
  });

  // Advanced API (indexed data)
  if (
    answers.indexing === "Polling RPC directly (eth_getLogs / Solana getSignatures loops)" ||
    answers.indexing === "Hosted Subgraph on The Graph" ||
    answers.indexing === "Custom in-house indexer over WebSocket" ||
    answers.advancedAPI === "Constantly (portfolio app, marketplace, gallery)" ||
    answers.advancedAPI === "Building it now and looking for an API"
  ) {
    recs.push({
      name: "Advanced API (Token, NFT, Query, Earnings)",
      why: `Your indexed data pattern (${answers.indexing}) and NFT/token usage (${answers.advancedAPI}) line up with Advanced API. One REST call replaces dozens of raw RPC requests for portfolio, NFT metadata, transaction history, and contract events.`,
      weight: (RISK.indexing[answers.indexing] ?? 0) + (RISK.advancedAPI[answers.advancedAPI] ?? 0),
    });
  }

  // Scaling Services
  if (
    answers.scaling === "Yes, evaluating Rollup-as-a-Service vendors now" ||
    answers.scaling === "Yes, considering an appchain (Cosmos SDK or similar)" ||
    answers.scaling === "Considering, but unsure if we need a separate chain"
  ) {
    recs.push({
      name: "Scaling Services (Rollup-as-a-Service + Appchain)",
      why: `Your chain plans (${answers.scaling}) map onto Ankr's end-to-end engineering for L2s and sidechains, including Polygon Supernets-style deployment. Polygon partnership delivered 30B monthly RPC requests for their ecosystem.`,
      weight: RISK.scaling[answers.scaling] ?? 1,
    });
  }

  // Staking Solutions
  if (
    answers.staking === "Considering an LST integration to attract TVL" ||
    answers.staking === "Yes, integrated liquid staking (ankrETH, lido, jito, etc.)" ||
    answers.staking === "Custodial product where users earn yield"
  ) {
    recs.push({
      name: "Staking Solutions (ankrETH, ankrBNB, ankrMATIC, ankrFTM, ankrXDC)",
      why: `Your staking plans (${answers.staking}) align with Ankr's $83M+ TVL liquid staking suite covering 9+ tokens and 18k+ users. Pre-built LSTs remove the validator-set + slashing-risk plumbing.`,
      weight: RISK.staking[answers.staking] ?? 1,
    });
  }

  // Premium Plan throughput
  if (
    answers.throughput === "300 to 1500 req/sec (Premium high tier)" ||
    answers.throughput === "1500+ req/sec (Enterprise dedicated)" ||
    answers.throughput === "30 to 300 req/sec (Premium territory)"
  ) {
    recs.push({
      name: "Premium Plan (private endpoints + 1500 req/sec)",
      why: `Your throughput need (${answers.throughput}) requires private endpoints. Premium unlocks 1500 req/sec, access to 55+ blockchains, 3 projects, multi-project statistics, and team accounts.`,
      weight: RISK.throughput[answers.throughput] ?? 1,
    });
  }

  // Multi-region for global geo
  if (
    answers.geo === "US + EU + APAC, latency-sensitive everywhere" ||
    answers.geo === "Truly global, including LATAM and MEA"
  ) {
    recs.push({
      name: "DePIN Global Routing (30+ regions, 760k geo locations)",
      why: `Your traffic profile (${answers.geo}) benefits directly from Ankr's decentralized node network. Bare-metal nodes in 30+ regions ensure shortest RTT for every user, with 760k unique geo locations served monthly.`,
      weight: RISK.geo[answers.geo] ?? 1,
    });
  }

  return recs.sort((a, b) => b.weight - a.weight).slice(0, 5);
}

function brief(answers: Answers, pct: number, b: Band, products: ReturnType<typeof topProducts>, plan: string) {
  const lines: string[] = [];
  lines.push(`Ankr Multi-Chain Coverage Audit`);
  lines.push(`Coverage score: ${pct} / 100 · ${b.label}`);
  lines.push(`Recommended Service Plan: ${plan}`);
  lines.push(``);
  lines.push(`Profile:`);
  for (const q of Q) {
    if (answers[q.id]) lines.push(`  • ${q.label.replace(/\?$/, "")}: ${answers[q.id]}`);
  }
  lines.push(``);
  lines.push(`Top Ankr products to evaluate:`);
  products.forEach((p, i) => lines.push(`  ${i + 1}. ${p.name} · ${p.why}`));
  lines.push(``);
  lines.push(`What this suggests: directional product fit based on stack patterns, not a measurement of your real bill or latency.`);
  lines.push(`Useful next step: pick the top 2 recommendations and run a side-by-side proof of concept against your current stack.`);
  return lines.join("\n");
}

export default function App() {
  const [answers, setAnswers] = useState<Answers>({});
  const [showResult, setShowResult] = useState(false);
  const [toast, setToast] = useState(false);
  const resultRef = useRef<HTMLDivElement | null>(null);

  const set = (id: string, v: string) => setAnswers((a) => ({ ...a, [id]: v }));
  const allAnswered = Q.every((q) => answers[q.id]);

  const pct = useMemo(() => score(answers), [answers]);
  const b = useMemo(() => band(pct), [pct]);
  const products = useMemo(() => topProducts(answers), [answers]);
  const plan = useMemo(() => planRec(answers.spend ?? "", answers.throughput ?? "", pct), [answers.spend, answers.throughput, pct]);

  const onGenerate = () => {
    setShowResult(true);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const onCopy = async () => {
    const text = brief(answers, pct, b, products, plan);
    try {
      await navigator.clipboard.writeText(text);
      setToast(true);
      setTimeout(() => setToast(false), 1600);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setToast(true);
      setTimeout(() => setToast(false), 1600);
    }
  };

  const reset = () => {
    setAnswers({});
    setShowResult(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const ringStyle: CSSProperties = {
    ["--score" as any]: pct,
    ["--ring-color" as any]: b.color,
  };

  return (
    <div className="wrap">
      <header className="brand-bar">
        <a
          href={BRAND.homepage}
          target="_blank"
          rel="noopener noreferrer"
          className="brand-logo"
          aria-label={BRAND.company}
        >
          <span dangerouslySetInnerHTML={{ __html: BRAND.logoSvg }} />
        </a>
        <span className="brand-chip">Independent audit</span>
      </header>
      <div className="eyebrow">For web3 teams evaluating Ankr · Pattern-based</div>
      <h1>{APP_TITLE}</h1>
      <p className="lede">{APP_TAGLINE}</p>

      <div className="card form-card">
        {Q.map((q) => (
          <div key={q.id} style={{ marginBottom: 16 }}>
            <label>{q.label}</label>
            <div className="pillgroup">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  className={"pill " + (answers[q.id] === opt ? "active" : "")}
                  onClick={() => set(q.id, opt)}
                  type="button"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div style={{ display: "flex", gap: 10, marginTop: 14, alignItems: "center", flexWrap: "wrap" }}>
          <button
            className="btn"
            disabled={!allAnswered}
            onClick={onGenerate}
            style={{ opacity: allAnswered ? 1 : 0.45, cursor: allAnswered ? "pointer" : "not-allowed" }}
          >
            Generate audit
          </button>
          <button className="btn secondary" onClick={reset}>
            Reset
          </button>
          <span style={{ color: "var(--muted)", fontSize: 12 }}>
            {allAnswered ? "Ready." : `${Object.keys(answers).length}/${Q.length} answered`}
          </span>
        </div>
      </div>

      {showResult && allAnswered && (
        <div ref={resultRef}>
          <div className="pdf-date">
            Generated {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </div>

          <div className="card">
            <h2>Your inputs</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, lineHeight: 1.6 }}>
              {Q.map((q) =>
                answers[q.id] ? (
                  <div key={q.id}>
                    <strong>{q.label.replace(/\?$/, "")}:</strong> {answers[q.id]}
                  </div>
                ) : null
              )}
            </div>
          </div>

          <div className="card">
            <div className="score-block">
              <div className="score-ring" style={ringStyle}>
                <div>{pct}</div>
              </div>
              <div>
                <div className={"tag " + b.tone}>{b.label}</div>
                <h2 style={{ marginTop: 8 }}>Ankr platform coverage score</h2>
                <div style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.5 }}>
                  Higher means more of Ankr's product surface (Web3 API, Advanced API, Scaling Services, Staking Solutions, DePIN routing) maps onto problems you already have. Lower means a narrower fit.
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2>Recommended Service Plan</h2>
            <div style={{ fontSize: 14, lineHeight: 1.6 }}>{plan}</div>
            <div style={{ color: "var(--muted)", fontSize: 12, lineHeight: 1.5, marginTop: 10 }}>
              Ankr's published plans: Public (free, public-tier rate limits), Freemium (200M API credits/month, public limits), Premium PAYG (per-credit billing, 1500 req/sec, 55+ chains, private endpoints), Premium Deal (committed annual contract), Enterprise (dedicated, custom SLAs, 80+ chains).
            </div>
          </div>

          <div className="card">
            <h2>Top Ankr products to evaluate</h2>
            <ul className="ticks">
              {products.length === 0 && <li>No major patterns flagged. Start with Web3 API as a baseline.</li>}
              {products.map((p, i) => (
                <li key={i}>
                  <strong>{p.name}.</strong> {p.why}
                </li>
              ))}
            </ul>
          </div>

          <div className="row">
            <div className="card tight">
              <h2>What this suggests</h2>
              <div style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.6 }}>
                Where Ankr's product surface maps onto problems you already have. Consolidating RPC, indexed data, scaling, and staking on one DePIN-backed platform usually beats stitching from four vendors.
              </div>
            </div>
            <div className="card tight">
              <h2>What this does not prove</h2>
              <div style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.6 }}>
                That Ankr is cheaper than your current stack on absolute dollars, or that DePIN nodes hit your specific p99 in your specific region. Run a side-by-side POC on the top 2 products before committing.
              </div>
            </div>
          </div>

          <div className="card">
            <h2>Questions worth asking next</h2>
            <ul className="ticks">
              <li>What share of our current RPC volume is portfolio, NFT, or transaction-history reads that Ankr Advanced API would replace with one REST call?</li>
              <li>If we moved to Premium PAYG at $0.00005 per Solana credit, what is our predicted monthly bill versus current spend?</li>
              <li>Does our peak RPS need a Premium tier (1500 req/sec ceiling) or do we already exceed it and need Enterprise dedicated nodes?</li>
              <li>Are we paying Lido/Jito-equivalent integration costs that ankrETH, ankrBNB, ankrMATIC could replace?</li>
              <li>Would Ankr Scaling Services be a faster path to a rollup or appchain than building with another RaaS vendor?</li>
            </ul>
          </div>

          <div className="card actions-card">
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn" onClick={onCopy}>
                Copy this brief
              </button>
              <button className="btn secondary" onClick={() => window.print()}>
                Download PDF
              </button>
              <button className="btn secondary" onClick={reset}>
                Run again with new inputs
              </button>
            </div>
          </div>

          <div className="pdf-footer">
            An independent tool by Ryan Lacerda. Not affiliated with {BRAND.company}. Visit {BRAND.company.toLowerCase()} at {BRAND.homepage}.
          </div>
        </div>
      )}

      <div className="footer-note">
        This is a directional, pattern-based audit built around Ankr's publicly documented product surface (Web3 API on 70+ chains, Advanced API for Token/NFT/Query/Earnings, Scaling Services for rollup and sidechain creation, Staking Solutions, DePIN node network in 30+ regions, Service Plans Public/Freemium/Premium/Enterprise). It does not measure your real stack. Treat it as a conversation starter, not a verdict.
        <div className="branding">Built as a value-first artifact. No accounts, no data collected, runs locally in your browser.</div>
      </div>

      <footer className="attribution">{BRAND.attribution}</footer>

      <div className={"toast " + (toast ? "show" : "")}>Brief copied to clipboard</div>
    </div>
  );
}
