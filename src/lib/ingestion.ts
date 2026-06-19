import "server-only";

import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

import type { EvidenceItem, Product, ProductDna } from "./product-dna";

const MAX_PAGES = 4;
const MAX_BYTES = 1_500_000;
const FETCH_TIMEOUT_MS = 8_000;
const SIGNAL_PATHS = /\b(product|pricing|features|solutions|about|customers|blog|launch|shop)\b/i;

type Page = {
  url: string;
  html: string;
  title: string;
  description: string;
  text: string;
};

function decodeEntities(value: string) {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code)),
    );
}

function clean(value: string) {
  return decodeEntities(value.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function unique<T>(items: T[], key: (item: T) => string, limit: number) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const normalized = key(item).toLowerCase().trim();
    if (!normalized || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  }).slice(0, limit);
}

function meta(html: string, key: string) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const property = tag.match(/(?:name|property)=["']([^"']+)["']/i)?.[1];
    if (property?.toLowerCase() !== key.toLowerCase()) continue;
    return clean(tag.match(/content=["']([^"']*)["']/i)?.[1] ?? "");
  }
  return "";
}

function attr(tag: string, name: string) {
  return decodeEntities(
    tag.match(new RegExp(`${name}=["']([^"']*)["']`, "i"))?.[1] ?? "",
  );
}

function toAbsolute(value: string, base: string) {
  try {
    return new URL(value, base).href;
  } catch {
    return "";
  }
}

function sentences(text: string) {
  return text
    .split(/(?<=[.!?])\s+|\s*[•|]\s*/)
    .map((item) => clean(item))
    .filter((item) => item.length >= 24 && item.length <= 240);
}

function sourceLabel(page: Page) {
  const path = new URL(page.url).pathname;
  return path === "/" ? "Homepage" : path.replace(/^\//, "").replace(/[-/]/g, " ");
}

function evidence(pages: Page[], pattern: RegExp, limit: number): EvidenceItem[] {
  return unique(
    pages.flatMap((page) =>
      sentences(page.text)
        .filter((sentence) => pattern.test(sentence))
        .map((value) => ({ value, source: sourceLabel(page) })),
    ),
    (item) => item.value,
    limit,
  );
}

function ipv4Blocked(address: string) {
  const parts = address.split(".").map(Number);
  const [a, b] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 0) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

function addressBlocked(address: string) {
  const normalized = address.toLowerCase().split("%")[0];
  if (isIP(normalized) === 4) return ipv4Blocked(normalized);
  if (isIP(normalized) !== 6) return true;
  if (normalized.startsWith("::ffff:")) {
    return ipv4Blocked(normalized.replace("::ffff:", ""));
  }
  return (
    normalized === "::" ||
    normalized === "::1" ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    /^fe[89ab]/.test(normalized) ||
    normalized.startsWith("2001:db8")
  );
}

async function validatePublicUrl(candidate: URL) {
  if (!['http:', 'https:'].includes(candidate.protocol)) {
    throw new Error("Use an http or https website URL.");
  }
  if (candidate.username || candidate.password) {
    throw new Error("URLs containing credentials are not supported.");
  }
  if (candidate.port && !["80", "443"].includes(candidate.port)) {
    throw new Error("Only standard website ports are supported.");
  }
  const hostname = candidate.hostname.toLowerCase().replace(/\.$/, "");
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error("Private network addresses cannot be analyzed.");
  }

  const addresses = await lookup(hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some(({ address }) => addressBlocked(address))) {
    throw new Error("This host resolves to a private or reserved network.");
  }
}

function normalizeInput(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error("Enter a website URL to analyze.");
  const candidate = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  candidate.hash = "";
  return candidate;
}

async function readBody(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BYTES) {
      await reader.cancel();
      throw new Error("This page is too large to analyze safely.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

async function fetchHtml(initialUrl: URL) {
  let current = initialUrl;
  for (let redirects = 0; redirects <= 2; redirects += 1) {
    await validatePublicUrl(current);
    const response = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        accept: "text/html,application/xhtml+xml",
        "user-agent": "TractionProductDNA/0.1 (+https://traction.build)",
      },
      cache: "no-store",
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new Error("The website returned an invalid redirect.");
      current = new URL(location, current);
      continue;
    }
    if (!response.ok) {
      throw new Error(`The website returned ${response.status}. Try another public page.`);
    }
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      throw new Error("That URL does not return a web page.");
    }
    const declaredLength = Number(response.headers.get("content-length") ?? 0);
    if (declaredLength > MAX_BYTES) throw new Error("This page is too large to analyze safely.");
    return { html: await readBody(response), finalUrl: current.href };
  }
  throw new Error("The website redirected too many times.");
}

function pageFromHtml(url: string, html: string): Page {
  const title =
    meta(html, "og:title") || clean(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const description =
    meta(html, "og:description") || meta(html, "description") || meta(html, "twitter:description");
  const withoutNoise = html
    .replace(/<(script|style|noscript|svg)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--([\s\S]*?)-->/g, " ");
  return { url, html, title, description, text: clean(withoutNoise).slice(0, 80_000) };
}

function highSignalLinks(page: Page) {
  const origin = new URL(page.url).origin;
  return unique(
    (page.html.match(/<a\b[^>]*href=["'][^"']+["'][^>]*>/gi) ?? [])
      .map((tag) => toAbsolute(attr(tag, "href"), page.url))
      .filter((href) => {
        if (!href) return false;
        const url = new URL(href);
        return url.origin === origin && SIGNAL_PATHS.test(url.pathname);
      }),
    (href) => href,
    MAX_PAGES - 1,
  );
}

function jsonLd(html: string) {
  const blocks = html.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi) ?? [];
  return blocks.flatMap((block) => {
    const raw = block.replace(/^<script\b[^>]*>/i, "").replace(/<\/script>$/i, "").trim();
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return [];
    }
  });
}

function walkJson(value: unknown, visit: (record: Record<string, unknown>) => void) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    value.forEach((item) => walkJson(item, visit));
    return;
  }
  const record = value as Record<string, unknown>;
  visit(record);
  Object.values(record).forEach((item) => walkJson(item, visit));
}

function productsFromPages(pages: Page[]): Product[] {
  const products: Product[] = [];
  for (const page of pages) {
    for (const block of jsonLd(page.html)) {
      walkJson(block, (record) => {
        const type = record["@type"];
        if (type !== "Product" && !(Array.isArray(type) && type.includes("Product"))) return;
        const offers = typeof record.offers === "object" && record.offers ? record.offers as Record<string, unknown> : {};
        const image = Array.isArray(record.image) ? record.image[0] : record.image;
        products.push({
          name: clean(String(record.name ?? "")),
          description: clean(String(record.description ?? "")) || undefined,
          price: offers.price ? `${offers.priceCurrency ?? "$"}${offers.price}` : undefined,
          image: typeof image === "string" ? toAbsolute(image, page.url) : undefined,
        });
      });
    }
  }
  return unique(products, (item) => item.name, 8);
}

function imagesFromPages(pages: Page[]) {
  return unique(
    pages.flatMap((page) => {
      const social = [meta(page.html, "og:image"), meta(page.html, "twitter:image")]
        .filter(Boolean)
        .map((url) => ({ url: toAbsolute(url, page.url), alt: page.title || "Product preview" }));
      const images = (page.html.match(/<img\b[^>]*>/gi) ?? []).map((tag) => ({
        url: toAbsolute(attr(tag, "src") || attr(tag, "data-src"), page.url),
        alt: clean(attr(tag, "alt")) || "Website image",
      }));
      return [...social, ...images];
    }).filter((image) => image.url && !image.url.startsWith("data:")),
    (item) => item.url,
    10,
  );
}

function colorsFromHtml(html: string) {
  const values = html.match(/#[0-9a-f]{6}\b/gi) ?? [];
  const ignored = new Set(["#ffffff", "#000000", "#fffFFF"]);
  return unique(values.filter((value) => !ignored.has(value.toLowerCase())), (value) => value, 5);
}

function linkTextEvidence(pages: Page[], pattern: RegExp, limit: number) {
  return unique(
    pages.flatMap((page) =>
      (page.html.match(/<(a|button)\b[^>]*>[\s\S]*?<\/\1>/gi) ?? [])
        .map((tag) => clean(tag))
        .filter((value) => value.length >= 2 && value.length <= 72 && pattern.test(value))
        .map((value) => ({ value, source: sourceLabel(page) })),
    ),
    (item) => item.value,
    limit,
  );
}

function inferOpportunities(input: {
  name: string;
  products: Product[];
  features: EvidenceItem[];
  benefits: EvidenceItem[];
  pricing: EvidenceItem[];
  offers: EvidenceItem[];
  content: EvidenceItem[];
}) {
  const product = input.products[0]?.name ?? input.name;
  const feature = input.features[0]?.value ?? `What makes ${product} different`;
  const benefit = input.benefits[0]?.value ?? `The outcome ${product} is built to deliver`;
  const price = input.pricing[0]?.value ?? "The product's pricing and value exchange";
  const offer = input.offers[0]?.value;
  const content = input.content[0]?.value;
  return [
    {
      id: "announce-product",
      title: `Announce ${product}`,
      description: "Lead with the sharpest customer outcome, then prove it with one concrete product detail.",
      format: "Launch post + X thread",
      evidence: benefit,
    },
    {
      id: "feature-thread",
      title: "Turn a feature into a thread",
      description: "Translate one product capability into the problem, mechanism, and payoff.",
      format: "5-post X thread",
      evidence: feature,
    },
    {
      id: offer ? "current-offer" : "explain-pricing",
      title: offer ? "Promote the current offer" : "Explain the pricing",
      description: "Make the commercial decision legible without overclaiming or manufactured urgency.",
      format: "Single post + reply",
      evidence: offer ?? price,
    },
    {
      id: content ? "repurpose-content" : "founder-story",
      title: content ? "Repurpose existing content" : "Tell the founder story",
      description: content
        ? "Extract one useful argument and adapt it into platform-native content."
        : "Build a credible narrative around why this product needed to exist.",
      format: "Narrative post",
      evidence: content ?? input.name,
    },
  ];
}

export async function analyzeWebsite(rawUrl: string): Promise<ProductDna> {
  const initial = normalizeInput(rawUrl);
  const rootResponse = await fetchHtml(initial);
  const root = pageFromHtml(rootResponse.finalUrl, rootResponse.html);
  const childPages = await Promise.allSettled(
    highSignalLinks(root).map(async (href) => {
      const response = await fetchHtml(new URL(href));
      return pageFromHtml(response.finalUrl, response.html);
    }),
  );
  const pages = [
    root,
    ...childPages.flatMap((result) => result.status === "fulfilled" ? [result.value] : []),
  ];
  const structured = pages.flatMap((page) => jsonLd(page.html));
  let organizationName = "";
  let structuredLogo = "";
  structured.forEach((block) => walkJson(block, (record) => {
    const type = record["@type"];
    if (["Organization", "SoftwareApplication", "WebSite"].includes(String(type))) {
      organizationName ||= clean(String(record.name ?? ""));
      const logo = typeof record.logo === "string" ? record.logo : "";
      structuredLogo ||= logo ? toAbsolute(logo, root.url) : "";
    }
  }));

  const name = meta(root.html, "og:site_name") || organizationName || root.title.split(/[|—–-]/)[0].trim() || initial.hostname;
  const products = productsFromPages(pages);
  if (!products.length) {
    products.push({ name, description: root.description || undefined });
  }
  const features = evidence(pages, /\b(feature|include|built|integrat|automat|track|connect|support|create|publish)\w*\b/i, 8);
  const benefits = evidence(pages, /\b(save|grow|increase|improve|faster|easier|without|so you can|help\w*|reduce|more)\b/i, 8);
  const audiences = evidence(pages, /\b(for (?:teams|founders|creators|developers|marketers|businesses|brands|agencies|you)|built for|designed for|whether you)\b/i, 6);
  const pricing = evidence(pages, /(?:[$€£]\s?\d+|\d+\s?(?:usd|usdc)|per month|\/month|pricing|free plan|annual)/i, 6);
  const painPoints = evidence(pages, /\b(problem|struggl|manual|waste|slow|difficult|fragment|expensive|overwhelm|without)\w*\b/i, 6);
  const differentiators = evidence(pages, /\b(unlike|only|unique|first|instead|different|open source|proprietary|native)\b/i, 6);
  const testimonials = evidence(pages, /(?:“[^”]+”|"[^"]+"|\b(?:love|recommend|changed|saved us|results?)\b)/i, 5);
  const offers = evidence(pages, /\b(free trial|free forever|discount|limited offer|early access|waitlist|money.back|guarantee)\b/i, 5);
  const existingContent = unique(
    pages.flatMap((page) =>
      SIGNAL_PATHS.test(new URL(page.url).pathname)
        ? [{ value: page.title || sourceLabel(page), source: sourceLabel(page) }]
        : [],
    ),
    (item) => item.value,
    6,
  );
  const callsToAction = linkTextEvidence(pages, /\b(start|try|get|join|book|buy|shop|learn|sign|download|contact|launch)\b/i, 8);
  const claims = evidence(pages, /(?:\b\d+(?:\.\d+)?%|\b#1\b|\bbest\b|\bfastest\b|\bleading\b|\bguarantee\w*)/i, 8)
    .map((item) => ({ ...item, support: /(?:case study|customers?|review|data|report)/i.test(item.value) ? "supported" as const : "review" as const }));
  const images = imagesFromPages(pages);
  const logo = structuredLogo || meta(root.html, "og:logo") || images.find((image) => /logo/i.test(image.alt))?.url;
  const opportunities = inferOpportunities({
    name,
    products,
    features,
    benefits,
    pricing,
    offers,
    content: existingContent,
  });

  return {
    identity: {
      name,
      description: root.description || products[0]?.description || `Product DNA extracted from ${initial.hostname}.`,
      domain: new URL(root.url).hostname,
      colors: colorsFromHtml(root.html),
      logo,
    },
    products,
    features,
    benefits,
    audiences,
    pricing,
    painPoints,
    differentiators,
    images,
    testimonials,
    offers,
    claims,
    existingContent,
    callsToAction,
    opportunities,
    sourcePages: pages.map((page) => page.url),
    extractedAt: new Date().toISOString(),
  };
}
