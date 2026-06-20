"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  X,
} from "lucide-react";

import type { AnalysisResponse, EvidenceItem, ProductDna } from "@/lib/product-dna";
import type {
  ActivityEvent,
  GeneratedCreative,
  GenerationJob,
} from "@/server/domain/generation";
import type { ProductDnaRecord } from "@/server/domain/product-dna";
import { WalletPanel } from "@/components/wallet-panel";

type View =
  | "input"
  | "analyzing"
  | "dna"
  | "generating"
  | "blitz"
  | "editor"
  | "activity";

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

function displayHost(value: string) {
  try {
    return new URL(/^https?:\/\//.test(value) ? value : `https://${value}`).hostname;
  } catch {
    return value || "website";
  }
}

function Header({
  compact = false,
  status = "AGENT ACTIVE",
  onActivity,
}: {
  compact?: boolean;
  status?: string;
  onActivity?: () => void;
}) {
  return (
    <header className={`flex h-16 items-center justify-between border-b border-border px-4 md:px-6 ${compact ? "bg-background" : "border-transparent"}`}>
      <div className="flex items-center gap-2 font-medium tracking-tight">
        <span className="flex size-8 items-center justify-center border border-border bg-card text-primary">
          <Mark />
        </span>
        Traction
      </div>
      <div className="flex items-center gap-2">
        {compact ? (
          <div className="hidden items-center gap-2 font-mono text-xs text-muted-foreground sm:flex">
            <span className="size-1.5 bg-primary" />
            {status}
          </div>
        ) : null}
        {onActivity ? (
          <button
            type="button"
            onClick={onActivity}
            aria-label="Open activity"
            className="flex min-h-10 items-center gap-2 px-2 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Activity className="size-4" aria-hidden />
            <span className="hidden sm:inline">Activity</span>
          </button>
        ) : null}
      </div>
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
          <ArrowRight className="size-4" aria-hidden />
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
                  {isDone ? <Check className="size-4" aria-hidden /> : String(index + 1).padStart(2, "0")}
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
            Review Product DNA
            <ArrowRight className="size-4" aria-hidden />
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

function GenerateRail({
  dna,
  loading,
  onGenerate,
}: {
  dna: ProductDna;
  loading: boolean;
  onGenerate: () => void;
}) {
  return (
    <aside className="border-t border-border bg-card px-4 py-8 md:px-6 lg:border-l lg:border-t-0">
      <div className="lg:sticky lg:top-6">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Agent proposal
        </p>
        <h2 className="mt-2 text-lg font-medium">Build the campaign stack</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Traction will turn the strongest evidence into four visual campaigns.
          No prompt needed.
        </p>
        <div className="mt-6 border-y border-border">
          {dna.opportunities.slice(0, 4).map((opportunity, index) => (
            <div
              key={opportunity.id}
              className="grid grid-cols-[2rem_1fr] gap-3 border-b border-border py-4 last:border-b-0"
            >
              <span className="font-mono text-xs text-primary">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="text-sm font-medium">{opportunity.title}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {opportunity.format}
                </p>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={onGenerate}
          disabled={loading}
          aria-busy={loading}
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait disabled:opacity-60"
        >
          <Sparkles className="size-4" aria-hidden />
          {loading ? "Generating campaigns" : "Generate four campaigns"}
        </button>
        <p className="mt-3 font-mono text-xs leading-5 text-muted-foreground">
          Publishing and wallet actions stay locked until you approve exact
          creative.
        </p>
      </div>
    </aside>
  );
}

function GenerationLoading({ dna }: { dna: ProductDna }) {
  return (
    <main
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-12 md:px-6"
      aria-busy="true"
    >
      <div className="mb-8 flex items-end justify-between border-b border-border pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Blitz Mode / generating
          </p>
          <h1 className="mt-2 text-2xl font-medium tracking-tight">
            Building campaigns for {dna.identity.name}
          </h1>
        </div>
        <span className="font-mono text-xs text-muted-foreground">3–6 variants</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="aspect-video animate-pulse border border-border bg-card" />
        <div className="space-y-4">
          <div className="h-5 w-2/3 animate-pulse bg-muted" />
          <div className="h-3 w-full animate-pulse bg-muted" />
          <div className="h-3 w-5/6 animate-pulse bg-muted" />
          <div className="mt-8 h-12 w-full animate-pulse bg-muted" />
        </div>
      </div>
    </main>
  );
}

function CreativeImage({
  creative,
  priority = false,
}: {
  creative: GeneratedCreative;
  priority?: boolean;
}) {
  return (
    <Image
      src={creative.imageDataUrl}
      alt={`Campaign creative: ${creative.angleTitle}`}
      width={creative.width}
      height={creative.height}
      priority={priority}
      unoptimized
      className="size-full object-cover"
    />
  );
}

function BlitzScreen({
  job,
  creatives,
  index,
  busy,
  error,
  onApprove,
  onReject,
  onActivity,
  onBack,
}: {
  job: GenerationJob;
  creatives: GeneratedCreative[];
  index: number;
  busy: boolean;
  error: string;
  onApprove: (creative: GeneratedCreative) => void;
  onReject: (creative: GeneratedCreative, reason?: string) => void;
  onActivity: () => void;
  onBack: () => void;
}) {
  const creative = creatives[index];
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!creative || busy) return;
    function keyboard(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (event.key === "ArrowLeft") onReject(creative);
      if (event.key === "ArrowRight") onApprove(creative);
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [busy, creative, onApprove, onReject]);

  if (!creative) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-16 md:px-6">
        <div className="w-full border-y border-border py-12 text-center">
          <Check className="mx-auto size-8 text-primary" aria-hidden />
          <h1 className="mt-4 text-2xl font-medium">Stack reviewed</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Approved work is ready for editing. Rejections are recorded for the
            next generation pass.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={onActivity}
              className="flex min-h-11 items-center gap-2 bg-primary px-5 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Activity className="size-4" aria-hidden />
              Open activity
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-11 border border-border px-5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Review Product DNA
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 md:py-10">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Blitz Mode
          </p>
          <h1 className="mt-1 text-xl font-medium tracking-tight">
            {creative.angleTitle}
          </h1>
        </div>
        <div className="text-right font-mono text-xs text-muted-foreground">
          <p>{index + 1} / {creatives.length}</p>
          <p className="mt-1 uppercase">
            {job.providerMode === "local" ? "LOCAL MOCK" : job.model}
          </p>
        </div>
      </div>

      <div className="grid overflow-hidden border border-border bg-card lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="aspect-video min-w-0 bg-background">
          <CreativeImage creative={creative} priority />
        </div>
        <section className="flex min-w-0 flex-col border-t border-border p-5 lg:border-l lg:border-t-0">
          <div className="flex-1">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Proposed X copy
            </p>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6">
              {creative.xCopy}
            </p>
            <label
              htmlFor="rejection-reason"
              className="mt-8 block text-xs font-medium text-muted-foreground"
            >
              Rejection reason <span className="font-normal">(optional)</span>
            </label>
            <input
              id="rejection-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Too generic, wrong emphasis…"
              className="mt-2 h-11 w-full border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {error ? (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onReject(creative, reason || undefined)}
              disabled={busy}
              aria-label="Reject campaign"
              className="flex min-h-14 items-center justify-center gap-2 border border-border bg-background text-sm font-semibold hover:border-destructive/60 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              <X className="size-5" aria-hidden />
              Reject
            </button>
            <button
              type="button"
              onClick={() => onApprove(creative)}
              disabled={busy}
              aria-label="Approve campaign"
              className="flex min-h-14 items-center justify-center gap-2 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              <Check className="size-5" aria-hidden />
              Approve
            </button>
          </div>
          <p className="mt-3 text-center font-mono text-xs text-muted-foreground">
            ← reject · approve →
          </p>
        </section>
      </div>
    </main>
  );
}

function EditorPreview({ creative }: { creative: GeneratedCreative }) {
  const { layers } = creative;
  const accent = layers.palette[0] ?? "#C7E85B";
  const canvas = layers.palette[1] ?? "#171913";
  return (
    <div
      className="relative aspect-[4/3] overflow-hidden border border-border sm:aspect-video"
      style={{ backgroundColor: canvas }}
    >
      <div className="absolute inset-5 border border-border sm:inset-7" />
      {layers.productImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={layers.productImageUrl}
          alt=""
          className="absolute right-0 top-0 h-full w-2/5 object-cover opacity-20"
        />
      ) : (
        <span
          className="absolute right-8 top-8 size-16 opacity-75 sm:right-12 sm:top-12 sm:size-24"
          style={{ backgroundColor: accent }}
        />
      )}
      <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-widest text-primary">
            {layers.layout}
          </span>
          <span
            className="size-5 border sm:size-8"
            style={{ borderColor: accent }}
          />
        </div>
        <div className="max-w-2xl">
          <h2 className="max-w-[78%] text-2xl font-semibold leading-tight tracking-tight sm:max-w-none sm:text-4xl">
            {layers.headline}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-foreground/80 sm:text-base">
            {layers.subhead}
          </p>
          <span
            className="mt-6 inline-flex min-h-10 items-center px-4 text-sm font-semibold text-primary-foreground"
            style={{ backgroundColor: accent }}
          >
            {layers.cta}
          </span>
        </div>
      </div>
    </div>
  );
}

function Composer({
  initialCreative,
  saving,
  error,
  onBack,
  onSave,
}: {
  initialCreative: GeneratedCreative;
  saving: boolean;
  error: string;
  onBack: () => void;
  onSave: (creative: GeneratedCreative) => Promise<boolean>;
}) {
  const [creative, setCreative] = useState(initialCreative);
  const [saved, setSaved] = useState(false);

  function layer<K extends keyof GeneratedCreative["layers"]>(
    key: K,
    value: GeneratedCreative["layers"][K],
  ) {
    setCreative((current) => ({
      ...current,
      layers: { ...current.layers, [key]: value },
    }));
    setSaved(false);
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 md:py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="flex min-h-10 items-center gap-2 px-1 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to stack
        </button>
        <span className="font-mono text-xs uppercase text-primary">
          Approved / editing
        </span>
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="min-w-0">
          <EditorPreview creative={creative} />
          <div className="mt-5">
            <label htmlFor="x-copy" className="text-sm font-medium">
              X caption or thread
            </label>
            <textarea
              id="x-copy"
              rows={7}
              value={creative.xCopy}
              onChange={(event) =>
                {
                  setCreative((current) => ({ ...current, xCopy: event.target.value }));
                  setSaved(false);
                }
              }
              className="mt-2 w-full resize-y border border-input bg-card p-4 text-sm leading-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="mt-2 text-right font-mono text-xs text-muted-foreground">
              {creative.xCopy.length} characters
            </p>
          </div>
        </div>
        <fieldset className="min-w-0 space-y-5 border-0 p-0">
          <legend className="mb-1 text-lg font-medium">Creative layers</legend>
          {[
            ["headline", "Headline"],
            ["subhead", "Subhead"],
            ["cta", "Call to action"],
          ].map(([key, label]) => (
            <div key={key}>
              <label htmlFor={`layer-${key}`} className="text-xs font-medium text-muted-foreground">
                {label}
              </label>
              <input
                id={`layer-${key}`}
                value={String(creative.layers[key as "headline" | "subhead" | "cta"])}
                onChange={(event) =>
                  layer(key as "headline" | "subhead" | "cta", event.target.value)
                }
                className="mt-2 h-11 w-full border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          ))}
          <div>
            <label htmlFor="palette-accent" className="text-xs font-medium text-muted-foreground">
              Accent color
            </label>
            <div className="mt-2 flex h-11 items-center gap-3 border border-input bg-card px-3">
              <input
                id="palette-accent"
                type="color"
                value={creative.layers.palette[0] ?? "#C7E85B"}
                onChange={(event) =>
                  layer("palette", [
                    event.target.value,
                    ...creative.layers.palette.slice(1),
                  ])
                }
                className="size-7 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <span className="font-mono text-xs text-muted-foreground">
                {creative.layers.palette[0] ?? "#C7E85B"}
              </span>
            </div>
          </div>
          <div>
            <label htmlFor="layout" className="text-xs font-medium text-muted-foreground">
              Layout
            </label>
            <select
              id="layout"
              value={creative.layers.layout}
              onChange={(event) =>
                layer(
                  "layout",
                  event.target.value as GeneratedCreative["layers"]["layout"],
                )
              }
              className="mt-2 h-11 w-full border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="launch">Launch</option>
              <option value="signal">Signal</option>
              <option value="split">Split</option>
              <option value="proof">Proof</option>
            </select>
          </div>
          <div>
            <label htmlFor="product-image" className="text-xs font-medium text-muted-foreground">
              Product image
            </label>
            <select
              id="product-image"
              value={creative.layers.productImageUrl ?? ""}
              onChange={(event) =>
                layer("productImageUrl", event.target.value || undefined)
              }
              className="mt-2 h-11 w-full border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">Generated image only</option>
              {creative.inputAssets.map((asset, index) => (
                <option key={asset} value={asset}>Source image {index + 1}</option>
              ))}
            </select>
          </div>
          {error ? (
            <p role="alert" className="text-sm text-destructive">{error}</p>
          ) : null}
          <WalletPanel contentHash={creative.contentHash} />
          <div className="grid gap-2 pt-2">
            <button
              type="button"
              onClick={async () => {
                if (await onSave(creative)) setSaved(true);
              }}
              disabled={saving}
              aria-busy={saving}
              className="flex min-h-11 items-center justify-center gap-2 border border-border bg-secondary px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              <Save className="size-4" aria-hidden />
              {saving ? "Saving draft" : "Save draft"}
            </button>
            <p
              aria-live="polite"
              className={`text-xs ${saved ? "text-primary" : "text-muted-foreground"}`}
            >
              {saved ? "Draft saved." : "Edits stay local until you save."}
            </p>
            <button
              type="button"
              disabled
              title="X credentials are not configured yet."
              className="flex min-h-11 cursor-not-allowed items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground opacity-50"
            >
              <Send className="size-4" aria-hidden />
              Connect X / Publish
            </button>
            <p className="text-xs leading-5 text-muted-foreground">
              Publishing unlocks only after X OAuth is configured. This draft is
              not a published post.
            </p>
          </div>
        </fieldset>
      </div>
    </main>
  );
}

function ActivityView({
  activity,
  loading,
  error,
  onBack,
  onRetry,
}: {
  activity: ActivityEvent[];
  loading: boolean;
  error: string;
  onBack: () => void;
  onRetry: () => void;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 md:px-6 md:py-12">
      <button
        type="button"
        onClick={onBack}
        className="flex min-h-10 items-center gap-2 px-1 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to work
      </button>
      <div className="mt-8 flex items-end justify-between border-b border-border pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Profile / Activity
          </p>
          <h1 className="mt-2 text-2xl font-medium">Agent activity</h1>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {activity.length} events
        </span>
      </div>
      {loading ? (
        <div className="space-y-4 py-6" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-16 animate-pulse border-b border-border bg-card" />
          ))}
        </div>
      ) : error ? (
        <div className="border-b border-border py-8">
          <p className="text-sm font-medium">Couldn’t load activity</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 flex min-h-10 items-center gap-2 border border-border px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-4" aria-hidden />
            Retry
          </button>
        </div>
      ) : activity.length === 0 ? (
        <div className="border-b border-border py-12 text-center">
          <Activity className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <p className="mt-4 text-sm font-medium">No campaign activity yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Analyze a product and generate the first campaign stack.
          </p>
        </div>
      ) : (
        <ol className="divide-y divide-border">
          {activity.map((item) => (
            <li key={item.id} className="grid gap-2 py-5 sm:grid-cols-[10rem_1fr_auto] sm:items-baseline">
              <time className="font-mono text-xs text-muted-foreground">
                {new Date(item.createdAt).toLocaleString()}
              </time>
              <div>
                <p className="text-sm font-medium">{item.detail}</p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {item.type.replaceAll("_", " ")}
                </p>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                {item.entityId.slice(0, 12)}
              </span>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-8 grid grid-cols-3 border-y border-border py-5 text-center">
        <div>
          <p className="font-mono text-lg">—</p>
          <p className="mt-1 text-xs text-muted-foreground">Impressions</p>
        </div>
        <div className="border-x border-border">
          <p className="font-mono text-lg">—</p>
          <p className="mt-1 text-xs text-muted-foreground">Projected</p>
        </div>
        <div>
          <p className="font-mono text-lg">—</p>
          <p className="mt-1 text-xs text-muted-foreground">Settled</p>
        </div>
      </div>
    </main>
  );
}

export function TractionWorkspace() {
  const [view, setView] = useState<View>("input");
  const [previousView, setPreviousView] = useState<View>("input");
  const [url, setUrl] = useState("");
  const [progress, setProgress] = useState(0);
  const [dna, setDna] = useState<ProductDna | null>(null);
  const [record, setRecord] = useState<ProductDnaRecord | null>(null);
  const [job, setJob] = useState<GenerationJob | null>(null);
  const [creatives, setCreatives] = useState<GeneratedCreative[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [editing, setEditing] = useState<GeneratedCreative | null>(null);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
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
        setRecord(null);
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
        setRecord(payload.record);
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
    setRecord(null);
    setJob(null);
    setCreatives([]);
    setActiveIndex(0);
    setError("");
    setView("analyzing");
    setRequestKey((current) => current + 1);
  }

  async function generate() {
    if (!record) return;
    setBusy(true);
    setError("");
    setView("generating");
    try {
      const response = await fetch("/api/generation/jobs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productDna: record, count: 4 }),
      });
      const payload = await response.json() as {
        ok: boolean;
        job?: GenerationJob;
        creatives?: GeneratedCreative[];
        error?: string;
      };
      if (!payload.ok || !payload.job || !payload.creatives) {
        throw new Error(payload.error || "Campaign generation failed.");
      }
      setJob(payload.job);
      setCreatives(payload.creatives);
      setActiveIndex(0);
      setView("blitz");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Campaign generation failed.");
      setView("dna");
    } finally {
      setBusy(false);
    }
  }

  async function decide(
    creative: GeneratedCreative,
    decision: "approve" | "reject",
    reason?: string,
  ) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/creatives/${creative.id}/${decision}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(decision === "reject" ? { reason } : {}),
      });
      const payload = await response.json() as {
        ok: boolean;
        creative?: GeneratedCreative;
        error?: string;
      };
      if (!payload.ok || !payload.creative) {
        throw new Error(payload.error || `Could not ${decision} this campaign.`);
      }
      setCreatives((current) =>
        current.map((item) => item.id === creative.id ? payload.creative! : item),
      );
      setActiveIndex((current) => current + 1);
      if (decision === "approve") {
        setEditing(payload.creative);
        setView("editor");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Decision failed.");
    } finally {
      setBusy(false);
    }
  }

  async function saveDraft(creative: GeneratedCreative) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/creatives/${creative.id}/draft`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ xCopy: creative.xCopy, layers: creative.layers }),
      });
      const payload = await response.json() as {
        ok: boolean;
        creative?: GeneratedCreative;
        error?: string;
      };
      if (!payload.ok || !payload.creative) {
        throw new Error(payload.error || "Could not save the draft.");
      }
      setEditing(payload.creative);
      setCreatives((current) =>
        current.map((item) => item.id === creative.id ? payload.creative! : item),
      );
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the draft.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function openActivity() {
    setPreviousView(view === "activity" ? previousView : view);
    setView("activity");
    setActivityLoading(true);
    setError("");
    try {
      const response = await fetch("/api/activity");
      const payload = await response.json() as {
        ok: boolean;
        activity?: ActivityEvent[];
        error?: string;
      };
      if (!payload.ok || !payload.activity) {
        throw new Error(payload.error || "Could not load activity.");
      }
      setActivity(payload.activity);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load activity.");
    } finally {
      setActivityLoading(false);
    }
  }

  if (view === "input") {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header onActivity={() => void openActivity()} />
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
          onContinue={() => setView("dna")}
        />
      </div>
    );
  }

  if (view === "activity") {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header compact status="ACTIVITY" />
        <ActivityView
          activity={activity}
          loading={activityLoading}
          error={error}
          onBack={() => setView(previousView === "activity" ? "input" : previousView)}
          onRetry={() => void openActivity()}
        />
      </div>
    );
  }

  if (!dna || !record) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex flex-1 items-center px-4">
          <UrlInput
            initialValue={url}
            error="Product DNA is not available. Run the analysis again."
            onSubmit={analyze}
          />
        </main>
      </div>
    );
  }

  if (view === "generating") {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header compact status="AGENT GENERATING" />
        <GenerationLoading dna={dna} />
      </div>
    );
  }

  if (view === "blitz" && job) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header compact status="AWAITING DECISION" onActivity={() => void openActivity()} />
        <BlitzScreen
          key={`${job.id}-${activeIndex}`}
          job={job}
          creatives={creatives}
          index={activeIndex}
          busy={busy}
          error={error}
          onApprove={(creative) => void decide(creative, "approve")}
          onReject={(creative, reason) => void decide(creative, "reject", reason)}
          onActivity={() => void openActivity()}
          onBack={() => setView("dna")}
        />
      </div>
    );
  }

  if (view === "editor" && editing) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header compact status="EDITING APPROVED CREATIVE" onActivity={() => void openActivity()} />
        <Composer
          key={editing.id}
          initialCreative={editing}
          saving={busy}
          error={error}
          onBack={() => setView("blitz")}
          onSave={saveDraft}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header compact status="PRODUCT DNA READY" onActivity={() => void openActivity()} />
      <div className="border-b border-border px-4 py-3 md:px-6">
        <button
          type="button"
          onClick={() => setView("input")}
          className="flex min-h-10 items-center gap-2 px-1 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Analyze another product
        </button>
      </div>
      {error ? (
        <div className="mx-auto w-full max-w-[90rem] px-4 pt-4 md:px-8">
          <div role="alert" className="flex items-center justify-between gap-4 border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="min-h-10 px-2 font-medium underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}
      <main className="mx-auto grid w-full max-w-[90rem] lg:grid-cols-[minmax(0,1fr)_24rem]">
        <ProductDnaPanel dna={dna} />
        <GenerateRail dna={dna} loading={busy} onGenerate={() => void generate()} />
      </main>
    </div>
  );
}
