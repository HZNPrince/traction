# Traction — canonical project overview

## Document status / Last updated

- **Status:** Living source of truth for product, architecture, UX, security boundaries, and delivery scope.
- **Last updated:** 2026-06-20.
- **Repository state described:** branch `codex/ingestion-resilience`, based on `17d2ec7`, with the resilient ingestion and automatic analysis-job unit in progress.
- **Current milestone:** make URL ingestion degrade gracefully, use evidence-bound text intelligence, and automatically reach a useful creative stack before the Vibiz-like light UX reset.
- **Related local documentation:** [SETUP.md](./SETUP.md), [brand.md](./brand.md), [contracts/README.md](./contracts/README.md), [README.md](./README.md).

This document distinguishes **current implementation** from **planned architecture**. A statement under a “Planned” heading is not a claim that the code exists.

## Canonical MVP scope — Blitz Mode

This section supersedes any dashboard-first or text-variant-first interpretation elsewhere in project history. The canonical MVP loop is:

> URL → Product DNA → generate visual content stack → approve/reject → edit approved creative and X copy → publish → track performance → settle base fee plus traction bonus on Monad

The default experience is **Blitz Mode**. Traction does the research and generation before asking the user to make a decision. The user reviews one stable, full-size visual campaign at a time:

- **Reject** with an X icon, optionally add a compact reason, record the decision, and advance immediately.
- **Approve** with a check icon and open the inline creative composer.
- Keyboard shortcuts may supplement, but never replace, visible controls.

The composer edits X caption/thread text and practical creative layers: headline, subhead, CTA, product image, palette, and layout variant. It shows the rendered creative, then offers Back, Save draft, and Connect X / Publish. No local draft is represented as published.

Profile/Activity is a chronological operational feed, not a dashboard landing page. It records generated, rejected, approved, drafted, published, measuring, and settled events; remote post links; metric snapshots; projected earnings; and settled earnings.

### MVP implementation order

1. Update this canonical handoff and preserve prior work.
2. Complete the typed Product DNA/generation backend: provenance, confidence, jobs, creatives, provider boundary, Cloudflare Workers AI adapter, deterministic local provider, services, endpoints, and tests.
3. Build the Blitz Mode decision stack and inline visual composer against those services.
4. Build Monad contracts as a separate feature with Foundry tests.
5. Add embedded-wallet and X adapters only after the local content loop works and credentials are available.

## 1. Product definition

### Name and pitch

**Traction** is an autonomous AI product and content distribution agent paid according to verified traction.

The user supplies a product website. Traction learns the product and its commercial context, proposes useful campaigns without requiring a blank prompt, publishes approved content through connected accounts, observes results, selects the next experiment, and earns a bounded base fee plus performance compensation through Monad contracts.

### Problem

Small product teams, founders, and growth operators repeatedly reconstruct the same context when creating distribution content. Generic AI writing tools generate copy without understanding the complete product, and scheduling tools automate posting without learning which message creates real business outcomes. Attribution is often weak, platform metrics are mutable Web2 data, and agencies or tools are usually paid for output volume rather than verified learning.

### Target users

- Early-stage founders launching a product, feature, offer, or campaign.
- Small product and growth teams without a dedicated distribution function.
- Developer-tool and crypto teams that need technically accurate content and attributable on-chain outcomes.
- Agencies or operators who want a reviewable agent workflow rather than an open-ended writing interface.

### Value proposition

Traction turns a public product surface into an inspectable Product DNA, converts that evidence into platform-ready campaign variants, and improves future work from measured outcomes. It aligns compensation with verified traction rather than content volume while keeping the user in control of claims, publishing identity, and maximum payout.

### What makes Traction agentic

Traction is not agentic because it calls a language model. It is agentic because it owns a durable decision loop with state, tools, observations, constraints, and economic consequences:

> understand → create → approve → publish → observe → decide → iterate → settle or reinvest

The agent retains campaign hypotheses, variant lineage, evidence, decisions, results, and budget state. It chooses the next bounded action using those observations. Humans approve external side effects and financial caps; the agent performs the work inside those constraints.

## 2. Non-goals and product boundaries

Traction is deliberately not:

- A generic AI content generator with a blank prompt as the primary interface.
- A social scheduler whose central value is a calendar or posting queue.
- A raw pay-per-view or pay-per-like system. Web2 engagement is soft evidence and cannot dominate payout.
- A promise that Web2 metrics are trustless. They remain attestations from an authorized collector.
- An ornamental crypto product. Monad is used for prefunded performance agreements, verified conversion attribution, settlement, and transparent reinvestment—not decorative wallet badges or unnecessary tokenization.
- A fully unsupervised account operator. OAuth, first publication, claims with weak support, payout terms, and material budget changes require explicit human action.
- A crawler for arbitrary private networks, authenticated dashboards, or unlimited sites.
- A substitute for legal review, advertising compliance, or platform policy review.

## 3. End-to-end user journey

1. **URL-first onboarding.** The first product screen asks only, “What are you launching?” The user pastes a public website URL. There is no marketing landing page in front of the task.
2. **Progressive extraction.** Traction shows concrete work as it reads site structure, finds products, maps customer value, identifies audiences, audits assets, and builds campaign opportunities.
3. **Product DNA review.** The user inspects evidence with source-page provenance. Missing information and unsupported claims remain visible rather than being silently inferred.
4. **Automatic visual content stack.** The agent derives campaign angles and image prompts from Product DNA without asking for a user prompt, then creates three to six ready-to-review visual campaigns.
5. **Blitz decisions.** The user sees one stable, full-size candidate at a time with image, angle/title, proposed X copy, and icon-led reject/approve controls. Reject advances immediately and may record a compact reason. Approve opens the composer.
6. **Content editing.** The user edits the approved X caption/thread and feasible creative layers: headline, subhead, CTA, product image, palette, and layout variant. The rendered image preview remains stable while controls change.
7. **Social authorization and publishing.** OAuth is requested only when the user chooses to publish. The user selects or confirms the account and approves the exact content. Traction records a content hash, authorized account, connector, and remote post ID.
8. **Performance contract approval.** The user reviews and approves the campaign’s maximum payout, base fee, verified-conversion rate, capped soft-metric component, milestones, deadline, and refund behavior. The escrow is prefunded on Monad testnet.
9. **Activity and live performance.** A chronological feed separates soft social metrics from verified Monad outcomes and shows post links, agent decisions, projected earnings, and settled earnings.
10. **Optimization and settlement.** The agent selects a winner, documents why, prepares the next creative, and settles bounded compensation. Unused campaign budget is refundable after expiry.

## 4. Product DNA

Product DNA is a typed, source-aware commercial model. It is broader than brand extraction and narrower than an unconstrained knowledge base. Every derived item should retain its source URL, extraction time, confidence, and whether it was observed, inferred, or user-authored.

### Canonical schema

| Area | Required fields and behavior |
|---|---|
| Identity | Product/company name, one-line description, domain, category, logo, favicon, detected colors, typography clues, visual style, language, locale. |
| Products/SKUs | Product or plan name, description, product URL, image, SKU/identifier where present, availability, target segment, relationships between plans/products. |
| Pricing and offers | Currency, amount, cadence, tiers, free plan/trial, discounts, guarantees, waitlists, deadlines, eligibility, source and freshness. Do not infer a price when none is public. |
| Audiences | Named segments, roles, industries, maturity, jobs-to-be-done, buying triggers, objections, and the exact language used to describe them. |
| Pain points | Explicit problems, current alternatives, costs, risks, friction, and unsupported inferred pain points clearly marked as hypotheses. |
| Features | Product capabilities and mechanisms. Keep distinct from benefits. |
| Benefits | User outcomes and commercial value. Link each benefit to supporting feature or proof when possible. |
| Differentiators | Explicit comparisons, unique mechanisms, positioning, proprietary assets, integrations, speed/cost claims, and competitor references. |
| Visual assets | Logos, product screenshots, OG images, diagrams, illustrations, media dimensions, alt text, source, likely reuse quality, and licensing uncertainty. |
| Testimonials and proof | Quote, attribution, customer, metric, case-study URL, context, and whether the proof supports a specific claim. |
| Voice | Tone attributes, vocabulary, sentence style, calls to action, banned or avoided phrases, and representative samples. |
| Claims policy | Allowed claims with supporting evidence; unsupported, ambiguous, expired, regulated, or superlative claims requiring review. |
| Existing content | Blog posts, changelog, launch notes, docs, videos, social links, publish date, topic, format, and repurposing potential. |
| Calls to action | CTA text, destination, funnel stage, required account/wallet action, and whether tracking can be attached. |
| Campaign angles | Structured hypotheses that combine audience, pain, promise, mechanism, proof, CTA, platform, and success criterion. |

### Current implementation

The extractor’s compatibility types remain in [src/lib/product-dna.ts](./src/lib/product-dna.ts). The canonical Zod schema and normalization boundary are implemented in [src/server/domain/product-dna.ts](./src/server/domain/product-dna.ts). `POST /api/analyze` returns both the existing UI shape and a canonical `ProductDnaRecord` with owner, revision, per-field provenance, extraction method, confidence, source URL, and observation time.

Current limitations:

- Canonical confidence, observation/inference labels, and source URLs are modeled, but the legacy heuristic extractor still provides page-level rather than exact DOM-span provenance.
- Voice and allowed/unsupported claim groups are normalized. Competitor entities, detailed SKU relationships, image licensing status, and content dates remain planned.
- Extraction is heuristic and deterministic. Model-assisted synthesis and user corrections are planned after evidence storage exists.
- Product DNA is currently held in client state after analysis; it is not persisted.

## 5. Agent model

### Durable state machine

| State | Responsibility | Exit condition |
|---|---|---|
| `INGESTING` | Fetch bounded public pages, extract evidence, flag gaps and risky claims. | A source-aware Product DNA draft exists or ingestion fails safely. |
| `STRATEGIZING` | Select audience, objective, campaign angle, platform, metric hierarchy, and budget hypothesis. | A reviewable campaign brief exists. |
| `GENERATING` | Produce traceable variants from approved evidence and platform templates. | Variants pass deterministic checks and are ready for human review. |
| `AWAITING_APPROVAL` | Freeze the exact content, account, tracked link, claims, and payout terms for review. | User approves, edits, rejects, or expires the proposal. |
| `PUBLISHING` | Acquire/refresh connector authorization, publish idempotently, and register content/post identifiers. | Remote post is recorded or a recoverable error is stored. |
| `OBSERVING` | Collect soft metrics and verified outcomes with provenance and freshness. | Observation window or decision threshold is reached. |
| `OPTIMIZING` | Compare variants, select a winner, explain the decision, and prepare the next experiment. | New proposal returns to approval, or the campaign stops. |
| `SETTLING` | Submit attestations/outcomes, accrue and claim within the cap, refund unused budget, and apply an approved reinvestment rule. | Funds and campaign status are final for the cycle. |

### Agent responsibilities

- Maintain the canonical campaign hypothesis and variant lineage.
- Use Product DNA evidence rather than inventing commercial facts.
- Select the smallest useful next experiment.
- Separate observed facts, model inference, and user edits.
- Explain decisions with metric provenance and uncertainty.
- Respect platform rules, campaign deadline, payout cap, claim policy, and publication limits.
- Record every external action with an idempotency key and auditable result.

### Agent tools

Planned tools are typed capabilities, not unrestricted browser or shell access:

- `ingestWebsite(url)` and `refreshProductDna(productId)`.
- `generateCampaignBrief(productDnaId, objective)`.
- `generateVariants(briefId, platformTemplate)`.
- `requestApproval(artifactHash, approvalType)`.
- `authorizeConnector(platform, accountIntent)`.
- `publishVariant(connectorId, variantId, idempotencyKey)`.
- `fetchMetrics(remotePostId, sinceCursor)`.
- `createTrackedLink(campaignId, contentId, destination)`.
- `readVerifiedConversions(campaignId, contentId)`.
- `attestMetrics(campaignId, cumulativeCounters)`.
- `prepareSettlement(campaignId)` and `proposeReinvestment(campaignId, amount)`.

### Deterministic safety policies

- Reject private, loopback, reserved, credential-bearing, non-HTTP(S), nonstandard-port, oversized, and redirect-unsafe ingestion targets.
- Never publish without an approval covering the exact content hash, account, connector, and tracked destination.
- Never create or increase a payout obligation beyond the approved prefunded maximum.
- Never treat likes, views, replies, reposts, or clicks as verified conversions.
- Cap the soft-metric contribution to compensation and store its attestation source.
- Never use claims marked unsupported or expired without explicit user confirmation.
- Do not silently change a tracked destination after approval.
- Use idempotency keys for publishing, conversion registration, attestation, accrual, and claims.
- Pause when connector authorization, metric freshness, contract state, or identity is ambiguous.

### Human approval boundaries

Humans approve:

- OAuth account connection and account selection.
- The exact first publication and every materially changed variant.
- Unsupported or regulated claims.
- Maximum campaign payout, rates, milestones, deadline, refund terms, and reinvestment limit.
- Any transaction signature that funds escrow, changes roles, claims funds, refunds funds, or reinvests.

The agent may autonomously analyze public data, draft content, compare results, select a recommendation, and prepare unsigned actions inside those bounds.

## 6. UX and design direction

### Reference and differentiation

Vibiz.ai is the UX reference for URL-first onboarding, visible “Business DNA” analysis, and a visual brand board. Traction improves this model by:

- Extracting commercial Product DNA rather than stopping at brand identity.
- Showing source-aware claims, pricing, offers, proof, CTAs, and campaign opportunities.
- Opening an intelligent action interface instead of an empty content prompt.
- Continuing through publishing, outcome measurement, optimization, and settlement.

### Carbon Lime

The full brand source is [brand.md](./brand.md) and the applied tokens are in [src/app/globals.css](./src/app/globals.css).

- Category/mood: ai/tech, minimal + premium, with a bold technical edge.
- Dark background: `#10110D`.
- Elevated surface: `#171913`.
- Primary: `#C7E85B`.
- Primary-soft: `#344018`.
- Foreground: `#F3F5EC`.
- Lime is reserved for decisive actions, active progress, verified outcomes, selected winners, and earned value.
- Working surfaces remain neutral. Cards and panels use no more than `8px` radius.

### Interface rules

- The first screen is the URL task, not a marketing page.
- Blitz Mode presents one full-size creative at a time with stable dimensions. Do not shrink the creative into a grid of cards.
- Approve and reject are clear icon controls with accessible names, at least 44px targets, and optional keyboard shortcuts.
- Avoid text-heavy nested cards around candidates. The creative, short angle, proposed X copy, and controls are the composition.
- Prefer one clear vertical reading line, flat borders, and quiet surfaces.
- Avoid oversized hero cards, nested cards, ornamental gradients, glowing orbs, decorative charts, and copy that explains obvious controls.
- Analysis communicates discoveries and missing evidence, not generic loading prose.
- Use real buttons/links, visible focus states, minimum 40px touch targets, AA contrast, reduced-motion support, and responsive layouts at 375px, 768px, and 1280px.
- Account connection appears at publish time, not during onboarding.

### Typography

**Decision:** Geist Sans for interface/editorial text and Geist Mono for state, metrics, addresses, hashes, and technical metadata. The CSS stacks prefer locally installed Geist and use system fallbacks; this avoids a network dependency during builds. Revisit only if a later brand review identifies a specific accessibility or differentiation problem.

## 7. Architecture and data flow

### Current implementation

- Next.js App Router, React, TypeScript, Tailwind CSS v4.
- `POST /api/analyze` performs bounded server-side ingestion and returns both the legacy UI response and canonical source-aware Product DNA.
- A client workspace manages input, progress, Product DNA rendering, opportunity selection, and campaign-brief preparation.
- Typed `GenerationJob`, `GeneratedCreative`, activity, and creative-transition schemas exist under [src/server/domain](./src/server/domain).
- A generation service derives three to six visual angles and prompts directly from Product DNA, records full generation metadata, and exposes job, decision, draft, and activity endpoints.
- The live image adapter calls Cloudflare Workers AI FLUX.1-schnell when credentials exist. The deterministic local adapter emits visibly labeled Carbon Lime SVG creatives when they do not.
- Storage is an explicit in-memory development repository. No durable database, background workflow engine, social connector, wallet integration, or contract package exists yet.

### Planned architecture

```mermaid
flowchart LR
    U["User"] --> W["Next.js web app"]
    W --> API["Typed application API"]
    API --> WF["Durable agent workflow"]
    WF --> ING["Bounded website ingestion"]
    ING --> WEB["Public product website"]
    WF --> LLM["Model gateway"]
    WF --> DB["Postgres + object storage"]
    WF --> CON["SocialConnector adapters"]
    CON --> SOC["X / Farcaster / Bluesky"]
    SOC --> MET["Soft metric collector"]
    W --> WAL["Wallet + Monad testnet"]
    MET --> ATT["EIP-712 cumulative attestation signer"]
    ATT --> ESC["PerformanceEscrow"]
    WAL --> FAC["CampaignFactory"]
    FAC --> ESC
    LINK["Tracked links"] --> ATTR["Attribution service"]
    ATTR --> REG["ConversionRegistry"]
    REG --> ESC
    ESC --> TRE["AgentTreasury"]
    DB <--> WF
```

### Planned request and event flow

1. Web app creates a product-analysis job.
2. Workflow ingests bounded pages and stores raw evidence plus normalized Product DNA.
3. User corrections create a new Product DNA revision; raw evidence remains immutable.
4. Workflow produces a campaign brief and variants tied to a DNA revision and model/template version.
5. Approval stores the exact artifact hash, account, connector, and payout terms.
6. Connector publishes idempotently and stores the remote post ID.
7. Tracked-link and conversion services attribute outcomes to campaign and content hashes.
8. Metric collector stores cumulative snapshots and signs EIP-712 attestations.
9. Agent compares normalized observations, proposes the next variant, and records its decision.
10. Contracts accrue and settle compensation within prefunded terms.

## 8. Website ingestion and SSRF limits

Current implementation is in [src/lib/ingestion.ts](./src/lib/ingestion.ts). It bounded-reads oversized responses instead of rejecting them, marks partial/truncated sources, uses browser-like request headers, checks every redirect, and crawls a small same-origin set of discovered and conventional product, feature, pricing, solution, use-case, and about pages within per-page and total time budgets. Restricted or JS-heavy shells return honest partial evidence rather than a fabricated complete profile.

### Current controls

- Accepts only HTTP and HTTPS.
- Rejects URL credentials and nonstandard ports.
- Rejects localhost, `.localhost`, `.local`, `.internal`, and DNS results in private/reserved IPv4 or IPv6 ranges.
- Revalidates each redirect and allows at most two redirects.
- Uses manual redirects, an 8-second request timeout, and no cache.
- Accepts only HTML/XHTML.
- Enforces a declared and streamed maximum of 1.5 MB per page.
- Reads the root page plus at most three same-origin, high-signal pages.
- Does not execute page JavaScript, submit forms, authenticate, or fetch arbitrary assets.
- Extracts metadata, JSON-LD, headings/text, links, image references, CTA text, and deterministic evidence patterns.

### Required hardening before production

- Pin the validated DNS result to the outbound connection or use an egress proxy to close DNS-rebinding gaps between resolution and fetch.
- Re-check resolved IPs for every connection and redirect at the network boundary.
- Add domain-level rate limits, concurrency limits, total-job byte/time budgets, retry policy, and robots/policy handling.
- Store response content type, status, final URL, hash, fetched time, and provenance.
- Sanitize all rendered text and proxy or validate remote images instead of loading arbitrary image URLs in the browser.
- Add malware/content scanning for stored files and block dangerous MIME types.
- Keep ingestion workers isolated from application credentials, database administration, cloud metadata, and internal service networks.

## 9. Content generation and editing

### Generation domain model

- `GenerationJob`: owner/workspace, Product DNA revision, status, requested candidate count, provider, model, prompt bundle, source assets, timestamps, error, and usage metadata.
- `GeneratedCreative`: job, owner, campaign angle, image prompt, provider/model, seed/options, source assets, output media, headline, subhead, CTA, proposed X copy, template/layers, content hash, status, decision reason, and timestamps.
- Explicit job statuses: `QUEUED`, `RUNNING`, `SUCCEEDED`, `PARTIALLY_SUCCEEDED`, `FAILED`, `CANCELLED`.
- Explicit creative statuses: `GENERATED`, `APPROVED`, `REJECTED`, `DRAFT`, `PUBLISHING`, `PUBLISHED`, `MEASURING`, `SETTLED`.
- Transitions are validated in one domain service; arbitrary status mutation is forbidden.

### Image generation providers

```ts
interface ImageGenerationProvider {
  readonly name: string;
  readonly mode: "live" | "local";
  readonly model: string;
  generate(input: ImageGenerationInput): Promise<ImageGenerationOutput>;
}
```

The hackathon live adapter uses Cloudflare Workers AI model `@cf/black-forest-labs/flux-1-schnell`. Credentials come only from environment variables. Store the full derived prompt, model, provider, seed/options, source asset references, timestamps, ownership metadata, and returned media metadata. Keep the interface swappable.

The deterministic local provider must run without credentials and must be clearly labeled **Preview mode** in the UI. It may generate light SVG/HTML-rendered campaign creatives from the actual extracted Product DNA and known templates. It must never imply that Cloudflare, X publishing, or Monad settlement succeeded.

Text intelligence uses the swappable `TextIntelligenceProvider` boundary. When configured, Cloudflare Workers AI uses `CF_TEXT_MODEL` (default `@cf/meta/llama-3.1-8b-instruct-fast`) with JSON schema output, bounded cleaned evidence, Zod validation, and one repair attempt. Without credentials, the deterministic evidence parser remains active and must surface unknowns rather than inventing generic campaign claims.

Use FLUX.1-schnell for the hackathon path. Do not silently substitute FLUX.1-dev; its licensing is unsuitable for the intended commercial path.

### Planned structures

```ts
type CampaignBrief = {
  objective: "launch" | "feature" | "pricing" | "comparison" | "story" | "offer" | "repurpose";
  audienceId: string;
  angle: { pain: string; promise: string; mechanism: string; proof?: string };
  callToActionId: string;
  platform: SocialPlatform;
  successCriteria: MetricDefinition[];
  approvedClaimIds: string[];
  prohibitedClaimIds: string[];
  maxVariants: number;
};

type ContentVariant = {
  id: string;
  parentVariantId?: string;
  campaignBriefId: string;
  productDnaRevisionId: string;
  platform: SocialPlatform;
  templateVersion: string;
  modelVersion: string;
  blocks: ContentBlock[];
  media: MediaRef[];
  trackedUrl: string;
  claimIds: string[];
  contentHash: `0x${string}`;
  status: "draft" | "approved" | "published" | "rejected";
};
```

### Template and editor approach

- Platform templates encode structural constraints: X single post/thread, Farcaster cast, Bluesky post/thread, and later Instagram/TikTok caption/media requirements.
- Generation consumes a typed brief and approved Product DNA evidence, not a free-form prompt alone.
- Use structured model output validated by Zod before rendering.
- Store content as ordered semantic blocks; render plain text for each platform adapter.
- Editor supports inline text editing, thread reordering, per-block character counts, media selection, tracked-link preview, claim warnings, and version history.
- Exact previews use platform dimensions and truncation rules but are clearly labeled as previews.
- Approval hashes the normalized publish payload, selected media hashes, tracked destination, account ID, and connector version.

### Current implementation

[src/server/services/generation-service.ts](./src/server/services/generation-service.ts) derives three to six evidence-bound visual prompts without a user prompt and records generation inputs, provider/model/mode, seed/options, source assets, media metadata, layers, X copy, hashes, ownership, timestamps, and decision state. [src/server/providers/image-generation.ts](./src/server/providers/image-generation.ts) implements the Cloudflare Workers AI and deterministic local adapters.

[src/server/services/analysis-service.ts](./src/server/services/analysis-service.ts) owns the real asynchronous URL-to-stack job states (`QUEUED`, `FETCHING`, `ENRICHING`, `GENERATING`, `READY`, `PARTIAL`, `FAILED`). `POST /api/analysis/jobs` returns immediately and schedules bounded analysis plus four evidence-bound creatives; `GET /api/analysis/jobs/:id` exposes actual server state. Product DNA review is optional in the corrected UX and generation begins automatically.

## 10. Social connectors

### Interface

```ts
interface SocialConnector {
  platform: SocialPlatform;
  authorize(input: AuthorizationIntent): Promise<AuthorizationUrl>;
  exchangeCode(input: OAuthCallback): Promise<StoredCredentialRef>;
  refreshToken(credentialRef: StoredCredentialRef): Promise<StoredCredentialRef>;
  validateAccount(credentialRef: StoredCredentialRef): Promise<SocialAccount>;
  publish(input: PublishRequest, idempotencyKey: string): Promise<PublishResult>;
  fetchMetrics(input: MetricCursorRequest): Promise<MetricSnapshot>;
  revoke(credentialRef: StoredCredentialRef): Promise<void>;
}
```

Credential values must be encrypted and referenced by opaque IDs. The agent never receives raw refresh tokens. Connector errors must distinguish authorization, policy, rate limit, validation, remote conflict, and transient failures.

### Feasibility and MVP decision

| Platform | Feasibility | Constraints | Decision |
|---|---|---|---|
| X | Best demo fit for short posts/threads and visible metrics. | API access, posting/metrics tiers, app credentials, rate limits, policy changes. | **Primary if valid credentials are available early.** |
| Farcaster via Neynar | Straightforward API integration and crypto-native audience. | Requires signer/account flow; metrics remain off-chain observations even though identity is crypto-native. | **First fallback; strong hackathon fit.** |
| Bluesky | Open AT Protocol, approachable publishing APIs, useful fallback. | Smaller target audience and different metric semantics. | **Second fallback or local integration test target.** |
| Instagram | Valuable for visual products. | Meta Business/Creator requirements, Graph API setup, app review, media constraints. | Deferred. |
| TikTok | Valuable for video distribution. | Content Posting API approval/audit, media pipeline, longer review risk. | Deferred. |

MVP implements one real connector. Do not build several partial connectors. Decide by credential availability before connector development starts: X first, otherwise Farcaster/Neynar, otherwise Bluesky.

## Embedded wallet boundary

Use Privy as the first live embedded-wallet adapter behind an `EmbeddedWalletProvider` interface. Provide a local/dev adapter so Product DNA, generation, decisions, editing, and drafts work before Privy credentials exist.

### Current implementation

The root provider conditionally initializes Privy only when `NEXT_PUBLIC_PRIVY_APP_ID` exists. Privy automatically creates an EVM embedded wallet for authenticated users and is restricted to Monad Testnet in the application configuration. The approved-creative composer shows wallet identity, MON and mUSDC balances, campaign economics, and two separate user-signature actions: ERC-20 allowance followed by atomic factory funding. Transaction states link to MonadVision. No backend signing key is used. When Privy or deployed contract addresses are missing, the panel explains the missing configuration and does not simulate a wallet or transaction.

- Create or attach one user-controlled embedded EVM wallet during onboarding.
- Monad Testnet is a supported/default chain after its chain ID, RPC, explorer, and currency values are verified against official Monad documentation.
- The user funds the embedded wallet and explicitly deposits campaign funds into escrow.
- The backend never possesses an unrestricted user signing key. User/Privy authorization signs user transactions.
- UI reports balances, pending/confirmed/failed deposits, transaction hashes, and explorer links honestly.

## 11. Traction measurement and attribution

### Metric classes

**Soft social metrics** are views/impressions, likes, replies, reposts/shares, profile visits, and tracked-link clicks. They are useful for optimization but remain Web2 data controlled by platform APIs and authorized collectors. Their payout weight is capped.

**Verified outcomes** are attributed actions with Monad evidence: unique-wallet waitlist registration, claim, mint, purchase, deposit, or another campaign-specific on-chain conversion. These drive the principal performance bonus.

### Tracked links

- Every published variant receives a campaign/content-specific short link.
- Redirect records campaign ID, content ID, timestamp bucket, referrer where available, privacy-safe client context, and destination version.
- Signed attribution parameters prevent casual tampering.
- Destination changes create a new version and require approval if the approved payload changes.
- A conversion carries the campaign/content attribution into the Monad action or registered proof.

### Conversion attribution

- `ConversionRegistry` enforces at most one conversion per wallet for a configured conversion key unless the campaign explicitly permits repeat events.
- Attribution window, conversion type, content hash, wallet, and destination contract are campaign terms.
- Off-chain services may prepare proofs, but the on-chain registry is the source of truth for verified conversion counts.

### EIP-712 metric attestations

The Web2 metric collector signs cumulative, typed snapshots containing at least:

- Chain ID and verifying contract.
- Campaign ID.
- Content hash and remote post hash/ID commitment.
- Authorized account commitment.
- Cumulative views, likes, replies, reposts, and clicks.
- Observation timestamp, validity deadline, and monotonic nonce.

The contract checks the authorized signer, EIP-712 domain, campaign/content registration, nonce, timestamp freshness, and monotonic counters. Cumulative snapshots make replay and out-of-order updates detectable. Attestations improve auditability; they do not make the original platform data trustless.

### Fraud and Sybil caveats

- Social engagement can be purchased, botted, deleted, revised, or reported differently across APIs.
- Unique wallets are not unique humans. Wallet farms and funded Sybil wallets remain possible.
- Verified conversions should require campaign-specific economic or application behavior, not wallet existence alone.
- Apply one-per-wallet rules, minimum action value where appropriate, attribution windows, destination allowlists, and anomaly monitoring.
- Cap bonuses, prefer milestones over unbounded linear rates, and retain a dispute/pause mechanism for compromised collectors.

## 12. Monad contract design

Target network for MVP: **Monad testnet, chain ID `10143`**. Use Solidity, Foundry, OpenZeppelin, viem, wagmi, and a mock stablecoin with explicit decimals.

### Current implementation

The Foundry package in [contracts](./contracts) implements:

- `MockUSDC`, a six-decimal unrestricted mint token for tests only.
- `PerformanceOracle`, with owner-managed reporters, monotonic scores, evidence hashes, and one-way finalization.
- `ConversionRegistry`, with campaign-owner configuration, an approved content hash, an optional economic minimum, one conversion per wallet, value forwarding, finalization, and deterministic on-chain evidence hashes.
- `CampaignFactory`, which deploys one escrow per campaign and atomically prefunds it through `SafeERC20`.
- `PerformanceEscrow`, with immutable creator, beneficiary, token, oracle, base fee, cumulative performance tiers, maximum payout, expiry, and terms hash.
- `AgentTreasury`, with owner withdrawals and a per-call reinvestment cap based on current token balance.

The simplified MVP settlement is `baseFee + cumulative reached tier bonuses`, capped structurally by prefunding. Settlement pays the beneficiary once and refunds unused budget to the creator in the same CEI-protected call. The creator can recover the full budget only after expiry while the campaign remains funded. Fifteen Foundry tests cover authorization, monotonic/finalized oracle state, conversion uniqueness and economic minimums, registry allowlisting, double settlement, tier boundaries with 256 fuzz runs, insufficient allowance, expiry/refunds, and treasury reinvestment caps.

This package is **not deployed**. No address in documentation or environment configuration is a deployment claim.

### `CampaignFactory`

Responsibilities:

- Deploy or register campaign escrows from validated immutable terms.
- Maintain canonical campaign IDs and implementation/version references.
- Emit creation events containing owner, agent beneficiary, token, maximum payout, deadline, and escrow address.
- Enforce approved implementation and initialization paths.

### `PerformanceEscrow`

Responsibilities:

- Hold the prefunded maximum payout.
- Store base fee, verified-conversion rate, optional capped soft-metric terms, milestones, cap, deadline, and beneficiaries.
- Register approved content hashes and authorized account/post commitments.
- Accept verified conversion totals and valid cumulative metric attestations.
- Accrue monotonically, allow pull-based claims, and refund unused budget after the deadline.

Primary formula:

```text
earned = min(
  maxPayout,
  baseFee
  + verifiedConversions * conversionRate
  + reachedMilestones
  + min(softMetricBonus, softMetricCap)
)
```

The simplified hackathon formula may omit `softMetricBonus` entirely:

```text
earned = min(maxPayout, baseFee + verifiedConversions * conversionRate + reachedMilestones)
```

### `ConversionRegistry`

Responsibilities:

- Register campaign/content attribution.
- Enforce the configured uniqueness key, initially one conversion per wallet per campaign/conversion type.
- Validate allowed destination/caller rules.
- Emit conversion events usable by the live board and escrow.

### `AgentTreasury`

Responsibilities:

- Receive earned compensation.
- Separate claimable earnings from an explicitly capped reinvestment allowance.
- Execute only allowlisted campaign funding actions subject to owner/user policy.
- Expose transparent balances and reinvestment events.

### Roles

- Campaign owner/funder: creates and funds terms, registers approvals, pauses where permitted, and refunds after deadline.
- Agent beneficiary: receives earned compensation; cannot change payout terms.
- Metric attester: signs Web2 cumulative metric snapshots; cannot move funds.
- Conversion registrar/destination: records qualified outcomes according to campaign policy.
- Treasury policy owner: controls reinvestment cap and allowed targets.

### Security invariants

- Escrow cannot pay more than its prefunded `maxPayout`.
- Accrued and claimed amounts are monotonic; claimed cannot exceed earned.
- Rates, milestone thresholds, token, beneficiary, deadline, and cap cannot change after activation except through an explicit cancellation path that cannot seize earned funds.
- Content must be registered before metrics or conversions accrue for it.
- Attestation nonces and counters cannot move backward or be replayed.
- Conversion uniqueness is enforced on-chain for the configured key.
- Refunds cannot include earned but unclaimed compensation.
- Claims and refunds use checks-effects-interactions, pull payments, and reentrancy protection.
- Token transfers use `SafeERC20`; mock stablecoin decimals are explicit.
- Administrative pause cannot silently rewrite economics.
- Factory initialization and implementation upgrades, if any, are access-controlled and tested.

### Core events

- `CampaignCreated`, `CampaignFunded`, `ContentRegistered`.
- `MetricAttestationAccepted`, `ConversionRecorded`, `MilestoneReached`.
- `Accrued`, `Claimed`, `Refunded`, `CampaignPaused`, `CampaignFinalized`.
- `TreasuryReceived`, `ReinvestmentApproved`, `Reinvested`.

### EIP-7702

EIP-7702 is optional and not required for the first slice or hackathon MVP. Consider it later only if delegated wallet actions materially reduce user friction without weakening approval clarity.

## 13. Data model and API surface

### Proposed database entities

| Entity | Purpose |
|---|---|
| `User` | Application identity and settings. |
| `Workspace` | Ownership and team boundary. |
| `Product` | Canonical product/domain record. |
| `IngestionJob` | URL, status, budgets, errors, source hashes, timing. |
| `SourcePage` | Final URL, status, content hash, metadata, fetched time, provenance. |
| `ProductDnaRevision` | Immutable normalized snapshot and user corrections. |
| `Evidence` | Field-level value, source span/URL, confidence, observation type. |
| `Campaign` | Objective, state-machine state, terms, deadline, contract references. |
| `CampaignBrief` | Audience, angle, CTA, platform, success criteria, policy. |
| `ContentVariant` | Versioned structured content, parent lineage, hashes, status. |
| `Approval` | Actor, artifact hash, scope, timestamp, expiry, result. |
| `SocialAccount` | Platform/account metadata and opaque credential reference. |
| `Publication` | Connector, content hash, remote post ID, timestamps, status. |
| `MetricSnapshot` | Cumulative soft metrics, source, cursor, attestation, freshness. |
| `TrackedLink` | Campaign/content destination and signed attribution metadata. |
| `Conversion` | Wallet, type, value, content attribution, chain transaction/log. |
| `AgentDecision` | Inputs, selected action, alternatives, rationale, policy version. |
| `ContractCampaign` | Chain, addresses, terms hash, funding and settlement state. |
| `TreasuryEntry` | Earnings, claims, approved reinvestment, transaction reference. |

### Proposed API endpoints

Current endpoints include:

- `POST /api/analysis/jobs` — create an asynchronous URL-to-creative-stack job.
- `GET /api/analysis/jobs/:id` — read real analysis, partial warnings, Product DNA, and generated creatives.

- `POST /api/analyze` — synchronous bounded analysis returning legacy and canonical Product DNA.

Implemented Blitz backend endpoints:

- `POST /api/generation/jobs` — derive visual angles/prompts from Product DNA and create a generation job.
- `GET /api/generation/jobs/:id` — job status, provider mode, progress, outputs, and errors.
- `POST /api/creatives/:id/approve` — validate transition and record ownership/decision metadata.
- `POST /api/creatives/:id/reject` — record optional compact reason and advance decision state.
- `PATCH /api/creatives/:id/draft` — save X copy and editable visual layers as a draft.
- `GET /api/activity` — chronological generation/decision/publish/measure/settle activity.
- `GET /api/connectors/x/authorize` — begin X OAuth 2.0 with PKCE at publish time.
- `GET /api/connectors/x/callback` — validate OAuth state, exchange the code, and store encrypted tokens in an HttpOnly cookie.
- `GET /api/connectors/x/status` — report configured/connected state without exposing tokens.
- `POST /api/publications/x` — save and re-hash the exact artifact, refresh credentials when needed, append its signed tracked link, upload its live raster, create the X post, and persist the remote ID/URL.
- `GET /r/:token` — verify a signed, expiring creative/content-hash attribution token, record the click, and redirect without leaking a referrer.

These endpoints currently use an `x-traction-owner` development ownership header with a `local-user` fallback. Replace this with authenticated workspace identity before multi-user deployment. Mutations are Zod-validated and state-checked. Next development uses an atomic JSON snapshot at `.data/traction-store.json`; production uses it only when `TRACTION_STORE_PATH` is explicitly configured. This adapter is durable for the local hackathon demo, not a substitute for transactional multi-user Postgres/object storage.

Planned endpoints:

- `POST /api/products` — create a product and asynchronous ingestion job.
- `GET /api/ingestions/:id` — job progress and discoveries.
- `GET /api/products/:id/dna` — latest Product DNA revision.
- `PATCH /api/products/:id/dna` — user corrections producing a new revision.
- `POST /api/campaigns` — create a draft campaign from DNA and objective.
- `POST /api/campaigns/:id/variants` — generate structured variants.
- `PATCH /api/variants/:id` — edit a draft and recompute normalized hash.
- `POST /api/variants/:id/approvals` — approve an exact artifact/account scope.
- `POST /api/publications` — idempotent approved publication.
- `GET /api/campaigns/:id/metrics` — merged soft and verified observations.
- `GET /r/:slug` — tracked redirect.
- `POST /api/conversions/prepare` — create conversion attribution payload.
- `POST /api/attestations/metrics` — authorized collector submits cumulative snapshot.
- `POST /api/campaigns/:id/decisions` — run or persist optimization decision.
- `POST /api/contracts/campaigns` — prepare factory transaction.
- `POST /api/contracts/:id/settlement` — prepare accrual/claim/refund transaction.
- `GET /api/events` — SSE or equivalent progress stream for analysis/campaign updates.

Use authorization checks, workspace scoping, request validation, idempotency keys, audit logs, and rate limits on every mutating endpoint.

## 14. Recommended stack and environment variables

### Stack

- Web: Next.js App Router, React, TypeScript, Tailwind CSS v4, shadcn-style primitives, Lucide icons.
- Validation: Zod at process and network boundaries.
- Data: Postgres with Drizzle or Prisma; object storage for immutable source/media artifacts.
- Durable work: a workflow engine with retries, timers, idempotency, and observable state. Choose one before implementing agent persistence.
- AI: provider-neutral model gateway with structured outputs, prompt/template versioning, traces, and spend limits.
- Auth: established session provider plus wallet linking; do not conflate app login with wallet ownership.
- Social: one `SocialConnector` implementation for MVP.
- Chain client: viem and wagmi.
- Contracts: Solidity, Foundry, OpenZeppelin.
- Observability: structured logs, request/job correlation IDs, error tracking, and workflow traces.

### Environment-variable inventory

Names only; never commit values:

```text
DATABASE_URL
DIRECT_DATABASE_URL
TRACTION_STORE_PATH
APP_BASE_URL
SESSION_SECRET
ENCRYPTION_KEY
OBJECT_STORAGE_ENDPOINT
OBJECT_STORAGE_BUCKET
OBJECT_STORAGE_ACCESS_KEY_ID
OBJECT_STORAGE_SECRET_ACCESS_KEY
MODEL_PROVIDER_API_KEY
TEXT_INTELLIGENCE_PROVIDER
CF_TEXT_MODEL
MODEL_NAME
MODEL_MAX_DAILY_SPEND
CF_ACCOUNT_ID
CLOUDFLARE_AI_API_TOKEN
CLOUDFLARE_AI_MODEL
IMAGE_GENERATION_PROVIDER
WORKFLOW_API_KEY
WORKFLOW_SIGNING_SECRET
X_CLIENT_ID
X_CLIENT_SECRET
X_REDIRECT_URI
X_TOKEN_ENCRYPTION_KEY
X_MEDIA_UPLOAD_ENABLED
NEYNAR_API_KEY
FARCASTER_SIGNER_UUID
BLUESKY_SERVICE_URL
BLUESKY_APP_PASSWORD
SOCIAL_TOKEN_ENCRYPTION_KEY
TRACKING_SIGNING_SECRET
METRIC_ATTESTER_PRIVATE_KEY
METRIC_ATTESTER_ADDRESS
MONAD_RPC_URL
MONAD_CHAIN_ID
DEPLOYER_ADDRESS
CAMPAIGN_FACTORY_ADDRESS
CONVERSION_REGISTRY_ADDRESS
AGENT_TREASURY_ADDRESS
MOCK_STABLECOIN_ADDRESS
NEXT_PUBLIC_MONAD_RPC_URL
NEXT_PUBLIC_MONAD_CHAIN_ID
NEXT_PUBLIC_MONAD_EXPLORER_URL
NEXT_PUBLIC_CAMPAIGN_FACTORY_ADDRESS
NEXT_PUBLIC_CONVERSION_REGISTRY_ADDRESS
NEXT_PUBLIC_PRIVY_APP_ID
PRIVY_APP_SECRET
NEXT_PUBLIC_MONAD_EXPLORER_URL
```

Private keys belong in a secrets manager and narrowly scoped runtime, not a general web process. Browser-visible variables must contain only public configuration.

## 15. Hackathon MVP and demo

### MVP scope

- Actual project URL ingestion and editable Product DNA.
- Three useful campaign angles derived from evidence.
- Three to six ready-to-review visual campaign candidates derived without a user prompt.
- One-at-a-time Blitz approve/reject loop with decision recording.
- Inline X copy and visual-layer editing with stable creative preview.
- OAuth only at publish time and one real published post.
- Monad testnet campaign creation with mock stablecoin escrow.
- Tracked variant link and one unique-wallet verified conversion.
- Live board separating soft metrics from verified outcomes.
- Agent winner selection, B2 generation, and recorded rationale.
- Base plus conversion bonus accrual, claim, and a bounded reinvestment demonstration.

### Explicitly deferred

- Multiple production-grade social connectors.
- Instagram and TikTok publishing.
- Unbounded autonomous publishing or spending.
- Production fraud adjudication and identity proof.
- Mainnet deployment, real stablecoin custody, fiat billing, or tax/accounting workflows.
- Video generation, advanced media editing, multi-language campaigns, and full content calendar.
- EIP-7702 delegation.
- Complex upgradeable contract architecture unless required by the hackathon.

### Three-minute live demo

**0:00–0:25 — Understand.** Paste Traction’s actual public project URL. Show progressive discoveries and the Product DNA—not a canned prompt.

**0:25–0:55 — Create.** Open three evidence-backed campaign angles. Select one, generate variants, edit one line, and show the exact social preview plus claim provenance.

**0:55–1:20 — Approve and publish.** Connect the demo social account at publish time. Approve the exact post and publish it. Show the remote post ID and registered content hash.

**1:20–1:45 — Fund performance.** Review Monad testnet escrow terms: base fee, conversion rate, milestone, cap, and deadline. Fund with mock stablecoin.

**1:45–2:15 — Convert.** An audience member scans the variant QR, lands through the attributed link, connects a wallet, and completes the Monad testnet conversion. Show the `ConversionRecorded` event.

**2:15–2:40 — Learn.** The live board updates soft metrics separately from the verified conversion. The agent selects the winner, explains the evidence, and prepares B2.

**2:40–3:00 — Settle.** Accrue and claim base plus bonus, then route a capped portion to AgentTreasury for the next experiment.

Closing line:

> This agent does not charge for producing more content. It earns for learning what grows the product.

### Demo fallback plan

Before demo day, implement and rehearse fallbacks; these are not currently in the repository:

- Store an immutable, timestamped ingestion fixture from the same public project URL and clearly label fallback mode.
- Pre-authorize a dedicated social demo account and retain a preflight check without storing secrets in git.
- Prepare a second connector path if X access fails.
- Deploy and verify contracts in advance; keep addresses and a funded test wallet ready through environment configuration.
- Seed two earlier metric snapshots and one earlier variant so the live optimization step has context.
- Keep a pre-recorded 90-second end-to-end capture only as a last resort, while still demonstrating at least one live transaction.
- Expose a demo health page checking site reachability, connector authorization, RPC, balances, contract code, and attester status.

### Judging-criteria mapping

| Criterion | Evidence in demo |
|---|---|
| Innovation | Agent compensation tied to bounded, verified traction rather than generation volume. |
| Technical execution | Real ingestion, durable typed state, real social publication, attribution, EIP-712 attestations, and Monad contracts. |
| Product quality | URL-first flow, visible Product DNA, inline review, precise approval boundaries, quiet operational UI. |
| Monad relevance | Prefunded escrow, verified conversion registry, transparent settlement, and agent treasury. |
| Agentic depth | Closed observation/decision/iteration loop with stored rationale and economic outcome. |
| Practical impact | A small team can move from product URL to measured distribution without rebuilding context. |

## 16. Testing strategy

### Unit tests

- URL normalization, DNS/private-range rejection, redirect validation, byte/page/time budgets, content-type checks, HTML parsing, JSON-LD traversal, evidence deduplication, and opportunity inference.
- Product DNA schema validation and revision logic.
- Template rendering, character limits, claim-policy checks, content normalization, and hashes.
- Metric normalization, winner selection, payout calculation, attribution-window logic, and Sybil filters.

### Contract tests

- Foundry unit and fuzz tests for payout cap, monotonic accrual, replay protection, nonce/counter monotonicity, conversion uniqueness, deadlines, refunds, claims, pause, role access, token decimals, and reentrancy.
- Invariant tests asserting escrow solvency and `claimed <= earned <= maxPayout`.
- EIP-712 domain, chain ID, signer rotation, expiration, and malformed attestation cases.
- Fork/testnet integration where stable and deterministic.

### Integration tests

- Ingestion job through Product DNA persistence using controlled fixture servers, redirects, oversized bodies, and private-address cases.
- Model structured-output validation and retry/fallback behavior.
- Connector OAuth callback, token refresh, idempotent publication, rate limit, duplicate request, and metric cursor behavior.
- Tracked redirect through attributed conversion and contract event ingestion.

### End-to-end tests

- URL → analysis → DNA correction → opportunity → generated variant → edit → approval.
- OAuth/publish against a test connector account.
- Escrow funding → conversion → live board → winner → settlement on Monad testnet.
- Error recovery for unreachable sites, revoked OAuth, RPC failure, failed transaction, and stale attestation.

### Accessibility and responsive tests

- Automated axe checks and manual keyboard-only navigation.
- Visible focus, semantic controls, labels/errors, live-region behavior, contrast, reduced motion, and screen-reader names.
- Test 375px, 768px, and 1280px widths with no horizontal overflow.
- Verify touch targets are at least 40px and exact social previews remain usable on mobile.

### Demo rehearsal

- Run the complete three-minute script repeatedly with timing.
- Execute a preflight checklist on the target venue network.
- Rehearse every fallback without misrepresenting cached data as live.
- Record transaction hashes, expected event sequence, account state, balances, and recovery steps.

## 17. Git workflow

- Use `codex/*` feature branches, for example `codex/product-dna`, `codex/content-variants`, or `codex/monad-escrow`.
- Keep commits narrowly scoped by feature, contract, migration, test, or documentation concern.
- Run relevant lint, type checks, tests, and production build before each commit; report failures honestly.
- Never stage unrelated files or user changes. Stage explicit paths.
- Do not mix generated artifacts, secrets, local caches, or environment files into commits.
- Commit architecture/scope changes together with an update to this document when the change would make `TRACTION.md` inaccurate.
- Prefer separate branches and commits for brand system, product behavior, contract behavior, and operational infrastructure.

## 18. Repository map and current status

### Repository map

```text
.
├── TRACTION.md                       # Canonical project source of truth
├── brand.md                          # Carbon Lime palette, typography, and voice
├── README.md                         # Scaffold-level setup notes; needs product rewrite
├── package.json                      # Next.js application scripts and dependencies
├── next.config.ts                    # Next/Turbopack configuration
├── contracts/
│   ├── src/                          # Factory, escrow, oracle, treasury, MockUSDC
│   ├── test/                         # Unit and fuzz tests
│   ├── script/                       # Monad Testnet deployment script
│   └── README.md                     # Commands, network, deployment boundary
├── src/app/
│   ├── api/
│   │   ├── analyze/route.ts          # Bounded analysis plus canonical Product DNA
│   │   ├── generation/jobs/          # Create/read generation jobs
│   │   ├── creatives/[id]/           # Approve, reject, and save draft
│   │   └── activity/route.ts         # Chronological agent activity
│   ├── globals.css                   # Applied semantic brand tokens
│   ├── globals.css.bak               # Pre-brand scaffold theme backup
│   ├── layout.tsx                    # Metadata and offline-safe font setup
│   └── page.tsx                      # Traction workspace entry point
├── src/components/
│   └── traction-workspace.tsx        # URL, DNA, Blitz review, editor, activity UI
├── src/lib/
│   ├── ingestion.ts                  # Bounded SSRF-aware extractor
│   └── product-dna.ts                # Legacy UI compatibility types
└── src/server/
    ├── domain/                       # Product DNA, job, creative, activity schemas
    ├── providers/                    # Cloudflare and deterministic image adapters
    ├── repositories/                 # Temporary in-memory generation store
    ├── security/                     # Testable public-URL safety boundary
    └── services/                     # Visual campaign orchestration and transitions
```

### Setup commands

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
cd contracts
forge fmt --check
forge test -vvv
```

The local application runs at `http://127.0.0.1:3000` or the URL printed by Next.js. Builds do not fetch fonts from the network.

### Current branch, commits, and milestone

- Current branch: `codex/ingestion-resilience`.
- Baseline scaffold: `4dadc55 chore(traction): scaffold Next.js application`.
- Brand system: `6ea123b feat(brand): apply Carbon Lime system`.
- Product DNA slice: `9c4406f feat(product-dna): add bounded website analysis flow`.
- Canonical documentation: `be4881c docs: add canonical Traction project overview`.
- Blitz Mode scope reset: `f6cdd6e docs: reset MVP scope around Blitz Mode`.
- Typed generation backend: `30ed507 feat(backend): add typed visual generation pipeline`.
- Blitz Mode UI: `427d753 feat(ui): build Blitz Mode campaign review`.
- Monad contracts: `350e70b feat(contracts): add Monad performance escrow`.
- Embedded wallets: `d1cee6d feat(wallet): add user-signed Monad campaign funding`.
- X publishing: `f52165e feat(x): add OAuth publishing connector`.
- Verified attribution: `40bbce9 feat(attribution): persist signed campaign evidence`.
- Conversion registry: `57f254c feat(contracts): add verified conversion registry`.
- Operator setup: `92cfd98 docs: add Traction operator setup runbook`.
- Current milestone: durable local content loop, signed attribution, tested contracts, user-signed Monad funding, and X OAuth publishing boundary.

### Completed work

- Carbon Lime semantic light/dark tokens and Geist typography.
- Product metadata and brand guidance.
- Quiet URL-first responsive interface.
- Server-side bounded public website ingestion with private/reserved network rejection.
- Graceful bounded reads for oversized responses, partial-result warnings, browser-like headers, safe redirect validation, and high-signal same-origin crawling.
- Cloudflare JSON-schema text intelligence plus a deterministic evidence-grounded fallback.
- Real server-side asynchronous analysis states that automatically continue into four generated campaigns.
- Deterministic extraction of core commercial Product DNA fields.
- Progressive analysis screen with discovery counts, error recovery, and source-aware evidence.
- Product DNA review and editable, evidence-backed opportunity preparation.
- Canonical Zod Product DNA with ownership, revision, provenance, extraction method, confidence, and allowed/unsupported claim groups.
- Typed generation jobs, generated creatives, activity events, and guarded creative transitions.
- Cloudflare Workers AI FLUX.1-schnell adapter plus deterministic visibly labeled local adapter.
- Generation, job status, approve, reject, save-draft, and activity endpoints.
- Unit coverage for URL safety, schema validation, transitions, deterministic output, credential fallback, and Cloudflare response handling.
- Stable one-at-a-time Blitz review with local/live provider labeling, optional rejection reason, visible icon controls, and keyboard shortcuts.
- Inline composer for X copy, headline, subhead, CTA, layout, and source-image selection with responsive creative preview.
- Chronological activity view and honest placeholders for impressions, projected earnings, and settled earnings.
- Draft save feedback and an explicitly non-published local/mock boundary.
- ESLint, TypeScript, 35 application tests, production build, and desktop/mobile browser verification pass.
- Foundry package with MockUSDC, authorized/finalized performance oracle, atomically funded campaign factory, capped tier escrow, and reinvestment-limited treasury.
- Fifteen passing Solidity unit/fuzz tests, including wallet conversion uniqueness, registry-to-oracle evidence, and 256-run tier-boundary fuzzing.
- Monad Testnet deployment script and README with chain `10143`; no deployment has been claimed.
- Conditional Privy authentication and embedded EVM wallet creation on Monad Testnet.
- Explicit two-signature mUSDC allowance and campaign-factory funding flow with balance and explorer states.
- X OAuth 2.0 Authorization Code with PKCE, state validation, encrypted HttpOnly token storage, refresh-token support, and popup completion messaging.
- X requests `tweet.read`, `tweet.write`, `users.read`, and `offline.access`; the latter is required because Traction refreshes the short-lived user access token. The local callback is `http://127.0.0.1:3000/api/connectors/x/callback` and must exactly match the X developer-app allowlist. Do not substitute `localhost`.
- Image upload additionally needs X's `media.write` scope. Traction requests it only when `X_MEDIA_UPLOAD_ENABLED=true` and otherwise fails honestly instead of widening consent silently.
- Real X image upload and post creation through the X API, with remote post ID/URL recorded in creative state and Activity.
- X publishing remains disabled until credentials exist and refuses deterministic local SVG mock assets instead of representing them as live posts.
- Atomic local JSON persistence with owner-scoped hydration across development-server restarts; `.data` is gitignored and production must opt in with `TRACTION_STORE_PATH`.
- Server-recomputed artifact hashes covering image, editable layers, and X copy; publishing uses the saved server artifact rather than client-supplied post media/text.
- Signed, expiring tracked links bind owner, creative, content hash, and destination; valid clicks are recorded before a no-referrer redirect.
- Foundry deployment signs through an external encrypted keystore and password file; the Solidity script no longer reads or requires a raw deployer private key.

### Immediate next steps

1. Replace the current terminal-style workspace with the light, calm automatic home → analysis → Blitz flow; make Brand Profile optional and Activity chronological.
2. Verify oversized and sparse public sites manually, including `netflix.com` and `aegisalert.xyz` when their networks permit crawling.
3. Faucet-fund the encrypted testnet deployer, broadcast and verify the already-successful deployment simulation, then configure the five public addresses.
4. Configure X OAuth credentials and verify one real post; the adapter is implemented but no live post is claimed without credentials.
5. Replace development owner headers and local JSON persistence with authenticated transactional storage before multi-user deployment.
6. Bind the exact server-recomputed artifact hash into deployed campaign terms and add the minimal Monad conversion page.

Exact operator setup and credential ownership are documented in [SETUP.md](./SETUP.md).

### Known risks and open decisions

- DNS rebinding is not fully closed until outbound connections are IP-pinned or routed through a controlled egress layer.
- Heuristic extraction is noisy on navigation-heavy pages; evidence spans, confidence, user corrections, and model-assisted synthesis are needed.
- Local state is restart-durable but the JSON adapter is single-process and unsuitable for concurrent/serverless production deployment.
- Exact edited-artifact approval is not yet bound into campaign terms; publish authorization is implemented through X user OAuth.
- The image provider boundary is decided for MVP; the durable workflow engine remains undecided.
- The X connector depends on an approved developer app, API credits, and a redirect URI that exactly matches `X_REDIRECT_URI`.
- Web2 metric access and semantics vary by platform and may change.
- Unique wallets do not eliminate Sybil behavior.
- Performance economics, soft-metric cap, conversion rate, and milestone values need simulation.
- Contract upgrade strategy and administrative pause scope remain open; minimize both for the MVP.
- The current escrow uses a simplified finalized performance score and cumulative tiers; content registration, unique-wallet conversion semantics, and EIP-712 Web2 metric attestations remain planned.
- Contracts are tested but undeployed; deployment addresses and on-chain activity must remain blank until a real Monad Testnet broadcast succeeds.
- Demo reliability requires fixtures, connector preflight, deployed contracts, test funds, and a rehearsed fallback.

## 19. How future agents should use this file

1. Read `TRACTION.md` before planning or editing the repository.
2. Read [brand.md](./brand.md) before frontend work.
3. Verify the actual branch, status, recent commits, dependencies, and source tree; this document records a point in time and may lag uncommitted work.
4. Treat sections labeled “Current implementation” as factual only after confirming the code.
5. Treat planned architecture as direction, not authorization to add every component at once.
6. Preserve the product boundaries, approval rules, metric distinctions, and security invariants unless the user explicitly changes them.
7. Update this file in the same feature commit whenever architecture, scope, state transitions, contract terms, connector choice, environment inventory, or milestone status changes.
8. Do not contradict this document silently. If code and documentation disagree, investigate, state the discrepancy, and update the appropriate source with a clear commit.
9. Keep secrets, credentials, private keys, real tokens, user data, and environment values out of this file.
10. Continue with the smallest end-to-end slice that advances the agent loop and leaves the repository buildable and reviewable.
