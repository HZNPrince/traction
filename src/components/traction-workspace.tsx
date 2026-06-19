"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import type { AnalysisResponse, EvidenceItem, ProductDna } from "@/lib/product-dna";

type View = "input" | "analyzing" | "workspace";

const analysisSteps = [
  { label: "Reading site structure", detail: "OG data, schema, headings, links" },
  { label: "Finding products", detail: "Products, SKUs, pricing, offers" },
  { label: "Mapping customer value", detail: "Features, benefits, pain points" },
  { label: "Learning the audience", detail: "Segments, proof, language" },
  { label: "Auditing usable assets", detail: "Images, CTAs, existing content" },
  { label: "Building campaign angles", detail: "Evidence-backed opportunities" },
];

function Mark({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none">
      <path d="M5 6.5h14M8.5 12h7M11 17.5h2" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

function Arrow({ direction = "right" }: { direction?: "right" | "left" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={`size-4 ${direction === "left" ? "rotate-180" : ""}`} fill="none">
      <path d="M4 10h12m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Check() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none">
      <path d="m4.5 10.5 3.25 3.25 7.75-8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function displayHost(value: string) {
  try {
    return new URL(/^https?:\/\//.test(value) ? value : `https://${value}`).hostname;
  } catch {
    return value || "website";
  }
}

function Header({ compact = false, status = "AGENT ACTIVE" }: { compact?: boolean; status?: string }) {
  return (
    <header className={`flex h-16 items-center justify-between border-b border-border px-4 md:px-6 ${compact ? "bg-background" : "border-transparent"}`}>
      <div className="flex items-center gap-2 font-medium tracking-tight">
        <span className="flex size-8 items-center justify-center border border-border bg-card text-primary">
          <Mark />
        </span>
        Traction
      </div>
      {compact ? (
        <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <span className="size-1.5 bg-primary" />
          {status}
        </div>
      ) : null}
    </header>
  );
}

function UrlInput({
  initialValue,
  error,
  onSubmit,
}: {
  initialValue: string;
  error: string;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState(initialValue);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(value);
  }

  return (
    <form onSubmit={submit} className="w-full max-w-2xl space-y-4" noValidate>
      <label htmlFor="website" className="block text-3xl font-medium tracking-tight sm:text-4xl">
        What are you launching?
      </label>
      <p className="max-w-xl text-sm leading-6 text-muted-foreground">
        Paste the public website. Traction will map the product before it creates anything.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="website"
          name="website"
          type="url"
          inputMode="url"
          autoComplete="url"
          autoFocus
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-describedby={error ? "website-error" : "website-hint"}
          aria-invalid={Boolean(error)}
          placeholder="https://yourproduct.com"
          className="h-12 min-w-0 flex-1 border border-input bg-card px-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          className="flex h-12 min-w-36 items-center justify-center gap-2 bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-40"
        >
          Build Product DNA
          <Arrow />
        </button>
      </div>
      {error ? (
        <div id="website-error" role="alert" className="flex items-start justify-between gap-4 border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => onSubmit(value)}
            className="min-h-10 shrink-0 px-2 font-medium text-foreground underline decoration-muted-foreground underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Try again
          </button>
        </div>
      ) : (
        <p id="website-hint" className="font-mono text-xs text-muted-foreground">
          Public http(s) URLs only · up to 4 high-signal pages
        </p>
      )}
    </form>
  );
}

function Analysis({
  url,
  progress,
  dna,
  error,
  onRetry,
  onBack,
  onContinue,
}: {
  url: string;
  progress: number;
  dna: ProductDna | null;
  error: string;
  onRetry: () => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const complete = Boolean(dna);
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 gap-12 px-4 py-10 md:grid-cols-[minmax(0,1fr)_20rem] md:px-6 md:py-16">
      <section aria-labelledby="analysis-title" aria-busy={!complete && !error}>
        <div className="mb-10 flex items-start justify-between gap-6">
          <div>
            <p className="mb-2 font-mono text-xs uppercase tracking-widest text-primary">Product DNA / ingesting</p>
            <h1 id="analysis-title" className="text-2xl font-medium tracking-tight sm:text-3xl">
              Learning {dna?.identity.name ?? displayHost(url)}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">{url}</p>
          </div>
          <span className="font-mono text-xs text-muted-foreground">{complete ? "100" : Math.min(92, (progress + 1) * 15)}%</span>
        </div>

        <div className="border-y border-border">
          {analysisSteps.map((step, index) => {
            const isDone = complete || index < progress;
            const active = !complete && index === progress;
            return (
              <div key={step.label} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-border py-4 last:border-b-0">
                <span className={`flex size-8 items-center justify-center border font-mono text-xs ${isDone ? "border-primary bg-primary text-primary-foreground" : active ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>
                  {isDone ? <Check /> : String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className={`text-sm font-medium ${active ? "text-foreground" : isDone ? "text-foreground" : "text-muted-foreground"}`}>{step.label}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{step.detail}</p>
                </div>
                {active ? <span className="size-2 animate-pulse bg-primary" /> : null}
              </div>
            );
          })}
        </div>

        {error ? (
          <div role="alert" className="mt-6 border border-destructive/40 bg-destructive/10 p-4">
            <p className="text-sm font-medium">Analysis stopped</p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={onRetry} className="min-h-10 border border-border bg-secondary px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Retry analysis
              </button>
              <button type="button" onClick={onBack} className="min-h-10 px-3 text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Use another URL
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <aside aria-label="Live discoveries" className="border-l border-border pl-6">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Discovered</p>
        <dl className="mt-6 space-y-5">
          {[
            ["Products", dna?.products.length],
            ["Benefits", dna?.benefits.length],
            ["Audiences", dna?.audiences.length],
            ["Images", dna?.images.length],
            ["Claims to review", dna?.claims.filter((claim) => claim.support === "review").length],
            ["Campaign angles", dna?.opportunities.length],
          ].map(([label, value]) => (
            <div key={String(label)} className="flex items-baseline justify-between border-b border-border pb-3">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className={`font-mono text-sm ${complete ? "text-primary" : "text-muted-foreground"}`}>{complete ? value : "—"}</dd>
            </div>
          ))}
        </dl>
        {complete ? (
          <button
            type="button"
            onClick={onContinue}
            className="mt-8 flex min-h-11 w-full items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Open creation workspace
            <Arrow />
          </button>
        ) : (
          <div className="mt-8 space-y-2" aria-hidden="true">
            <div className="h-3 w-full animate-pulse bg-muted" />
            <div className="h-3 w-3/4 animate-pulse bg-muted" />
          </div>
        )}
      </aside>
    </main>
  );
}

function EmptyFinding({ children }: { children: string }) {
  return <p className="py-3 text-sm text-muted-foreground">{children}</p>;
}

function EvidenceList({ items, empty }: { items: EvidenceItem[]; empty: string }) {
  if (!items.length) return <EmptyFinding>{empty}</EmptyFinding>;
  return (
    <ul className="divide-y divide-border">
      {items.map((item) => (
        <li key={`${item.source}-${item.value}`} className="grid gap-1 py-3 text-sm sm:grid-cols-[1fr_7rem] sm:gap-4">
          <span className="leading-6">{item.value}</span>
          <span className="font-mono text-xs text-muted-foreground sm:text-right">{item.source}</span>
        </li>
      ))}
    </ul>
  );
}

function DnaSection({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section className="border-t border-border py-6">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-sm font-semibold">{title}</h2>
        <span className="font-mono text-xs text-muted-foreground">{count}</span>
      </div>
      {children}
    </section>
  );
}

function ProductDnaPanel({ dna }: { dna: ProductDna }) {
  return (
    <div className="min-w-0 px-4 py-8 md:px-8">
      <div className="mb-8 flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 flex items-center gap-3">
            {dna.identity.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={dna.identity.logo} alt={`${dna.identity.name} logo`} className="size-10 border border-border bg-card object-contain p-1" />
            ) : (
              <span className="flex size-10 items-center justify-center border border-border bg-card font-mono text-sm text-primary">{dna.identity.name.slice(0, 2).toUpperCase()}</span>
            )}
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Product DNA</p>
              <h1 className="text-2xl font-medium tracking-tight">{dna.identity.name}</h1>
            </div>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">{dna.identity.description}</p>
        </div>
        <div className="flex gap-2" aria-label="Detected brand colors">
          {dna.identity.colors.length ? dna.identity.colors.map((color) => (
            <span key={color} title={color} className="size-7 border border-border" style={{ backgroundColor: color }} />
          )) : <span className="text-xs text-muted-foreground">No CSS colors found</span>}
        </div>
      </div>

      <DnaSection title="Products & pricing" count={dna.products.length + dna.pricing.length}>
        <div className="divide-y divide-border">
          {dna.products.map((product) => (
            <div key={product.name} className="grid gap-2 py-3 text-sm sm:grid-cols-[10rem_1fr_auto] sm:gap-4">
              <p className="font-medium">{product.name}</p>
              <p className="leading-6 text-muted-foreground">{product.description ?? "No structured description found."}</p>
              <p className="font-mono text-xs text-primary">{product.price ?? "—"}</p>
            </div>
          ))}
        </div>
        <EvidenceList items={dna.pricing} empty="No public pricing language found." />
      </DnaSection>

      <div className="grid gap-x-8 lg:grid-cols-2">
        <DnaSection title="Features" count={dna.features.length}>
          <EvidenceList items={dna.features} empty="No explicit features found." />
        </DnaSection>
        <DnaSection title="Benefits" count={dna.benefits.length}>
          <EvidenceList items={dna.benefits} empty="No explicit customer outcomes found." />
        </DnaSection>
        <DnaSection title="Audiences" count={dna.audiences.length}>
          <EvidenceList items={dna.audiences} empty="The website does not name a specific audience." />
        </DnaSection>
        <DnaSection title="Pain points" count={dna.painPoints.length}>
          <EvidenceList items={dna.painPoints} empty="No customer problem language found." />
        </DnaSection>
        <DnaSection title="Differentiators" count={dna.differentiators.length}>
          <EvidenceList items={dna.differentiators} empty="No explicit differentiators found." />
        </DnaSection>
        <DnaSection title="Proof & testimonials" count={dna.testimonials.length}>
          <EvidenceList items={dna.testimonials} empty="No attributable proof found. Avoid social-proof claims." />
        </DnaSection>
      </div>

      <DnaSection title="Claims audit" count={dna.claims.length}>
        {dna.claims.length ? (
          <ul className="divide-y divide-border">
            {dna.claims.map((claim) => (
              <li key={claim.value} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <p className="text-sm leading-6">{claim.value}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">{claim.source}</p>
                </div>
                <span className={`w-fit border px-2 py-1 font-mono text-[0.6875rem] uppercase ${claim.support === "supported" ? "border-primary/40 text-primary" : "border-border text-muted-foreground"}`}>
                  {claim.support === "supported" ? "Evidence nearby" : "Review before use"}
                </span>
              </li>
            ))}
          </ul>
        ) : <EmptyFinding>No quantitative or superlative claims found.</EmptyFinding>}
      </DnaSection>

      <DnaSection title="Usable images" count={dna.images.length}>
        {dna.images.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {dna.images.slice(0, 8).map((image) => (
              <figure key={image.url} className="min-w-0">
                <div className="aspect-[4/3] overflow-hidden border border-border bg-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.url} alt={image.alt} loading="lazy" className="size-full object-cover" />
                </div>
                <figcaption className="mt-2 truncate text-xs text-muted-foreground">{image.alt}</figcaption>
              </figure>
            ))}
          </div>
        ) : <EmptyFinding>No reusable website images found.</EmptyFinding>}
      </DnaSection>

      <DnaSection title="Existing content & CTAs" count={dna.existingContent.length + dna.callsToAction.length}>
        <EvidenceList items={[...dna.existingContent, ...dna.callsToAction]} empty="No reusable content or clear call to action found." />
      </DnaSection>

      <footer className="border-t border-border pt-4 font-mono text-xs text-muted-foreground">
        {dna.sourcePages.length} source pages · extracted {new Date(dna.extractedAt).toLocaleString()}
      </footer>
    </div>
  );
}

function CreationRail({ dna }: { dna: ProductDna }) {
  const [selectedId, setSelectedId] = useState(dna.opportunities[0]?.id ?? "");
  const selected = useMemo(() => dna.opportunities.find((item) => item.id === selectedId), [dna.opportunities, selectedId]);
  const [brief, setBrief] = useState(dna.opportunities[0]?.evidence ?? "");
  const [prepared, setPrepared] = useState(false);

  return (
    <aside className="border-t border-border bg-card px-4 py-8 md:px-6 lg:border-l lg:border-t-0">
      <div className="lg:sticky lg:top-6">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Create from evidence</p>
        <h2 className="mt-2 text-lg font-medium">Choose the next move</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Traction starts with the commercial opportunity, not an empty prompt.</p>

        <div className="mt-6 divide-y divide-border border-y border-border">
          {dna.opportunities.map((opportunity) => {
            const active = opportunity.id === selectedId;
            return (
              <button
                key={opportunity.id}
                type="button"
                onClick={() => {
                  setSelectedId(opportunity.id);
                  setBrief(opportunity.evidence);
                  setPrepared(false);
                }}
                aria-pressed={active}
                className={`group flex min-h-20 w-full items-start justify-between gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${active ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                <span>
                  <span className="block text-sm font-medium">{opportunity.title}</span>
                  <span className="mt-1 block text-xs leading-5">{opportunity.format}</span>
                </span>
                <span className={`mt-1 flex size-6 shrink-0 items-center justify-center border ${active ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                  {active ? <Check /> : <Arrow />}
                </span>
              </button>
            );
          })}
        </div>

        {selected ? (
          <div className="mt-6">
            <p className="text-sm leading-6">{selected.description}</p>
            <label htmlFor="campaign-brief" className="mt-5 block text-xs font-medium text-muted-foreground">Starting evidence</label>
            <textarea
              id="campaign-brief"
              value={brief}
              onChange={(event) => {
                setBrief(event.target.value);
                setPrepared(false);
              }}
              rows={5}
              className="mt-2 w-full resize-y border border-input bg-background p-3 text-sm leading-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button
              type="button"
              onClick={() => setPrepared(true)}
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {prepared ? "Campaign brief prepared" : "Prepare campaign brief"}
              {prepared ? <Check /> : <Arrow />}
            </button>
            <p aria-live="polite" className={`mt-2 text-xs leading-5 ${prepared ? "text-primary" : "text-muted-foreground"}`}>
              {prepared
                ? "Ready for the generation state: editable X-ready variants and an exact post preview."
                : "Choose and edit the evidence Traction should carry into variant generation. Account connection waits until publish."}
            </p>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

export function TractionWorkspace() {
  const [view, setView] = useState<View>("input");
  const [url, setUrl] = useState("");
  const [progress, setProgress] = useState(0);
  const [dna, setDna] = useState<ProductDna | null>(null);
  const [error, setError] = useState("");
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    if (view !== "analyzing" || dna || error) return;
    const timer = window.setInterval(() => {
      setProgress((current) => Math.min(current + 1, analysisSteps.length - 1));
    }, 850);
    return () => window.clearInterval(timer);
  }, [view, dna, error]);

  useEffect(() => {
    if (view !== "analyzing" || !url) return;
    const controller = new AbortController();
    async function run() {
      try {
        setError("");
        setDna(null);
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ url }),
          signal: controller.signal,
        });
        const payload = await response.json() as AnalysisResponse;
        if (!payload.ok) throw new Error(payload.error);
        setProgress(analysisSteps.length);
        setDna(payload.dna);
      } catch (caught) {
        if (controller.signal.aborted) return;
        setError(caught instanceof Error ? caught.message : "The website could not be analyzed.");
      }
    }
    void run();
    return () => controller.abort();
  }, [url, view, requestKey]);

  function analyze(nextUrl: string) {
    setUrl(nextUrl.trim());
    setProgress(0);
    setDna(null);
    setError("");
    setView("analyzing");
    setRequestKey((current) => current + 1);
  }

  if (view === "input") {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex flex-1 items-center px-4 pb-20 md:px-6">
          <div className="mx-auto w-full max-w-6xl">
            <UrlInput initialValue={url} error={error} onSubmit={analyze} />
          </div>
        </main>
      </div>
    );
  }

  if (view === "analyzing") {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header compact status={dna ? "PRODUCT DNA READY" : "AGENT INGESTING"} />
        <Analysis
          url={url}
          progress={progress}
          dna={dna}
          error={error}
          onRetry={() => setRequestKey((current) => current + 1)}
          onBack={() => {
            setError("");
            setView("input");
          }}
          onContinue={() => setView("workspace")}
        />
      </div>
    );
  }

  if (!dna) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex flex-1 items-center px-4"><UrlInput initialValue={url} error="Product DNA is not available. Run the analysis again." onSubmit={analyze} /></main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header compact status="PRODUCT DNA READY" />
      <div className="border-b border-border px-4 py-3 md:px-6">
        <button
          type="button"
          onClick={() => setView("input")}
          className="flex min-h-10 items-center gap-2 px-1 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Arrow direction="left" />
          Analyze another product
        </button>
      </div>
      <main className="mx-auto grid w-full max-w-[90rem] lg:grid-cols-[minmax(0,1fr)_24rem]">
        <ProductDnaPanel dna={dna} />
        <CreationRail dna={dna} />
      </main>
    </div>
  );
}
