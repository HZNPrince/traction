import { createHash } from "node:crypto";

import { z } from "zod";

export type ImageGenerationInput = {
  prompt: string;
  seed: number;
  width: number;
  height: number;
  sourceAssets: string[];
  headline: string;
  subhead: string;
  cta: string;
  colors: string[];
};

export type ImageGenerationOutput = {
  imageDataUrl: string;
  mediaType: string;
  width: number;
  height: number;
  provider: string;
  providerMode: "live" | "local";
  model: string;
  seed: number;
  options: Record<string, unknown>;
};

export interface ImageGenerationProvider {
  readonly name: string;
  readonly mode: "live" | "local";
  readonly model: string;
  generate(input: ImageGenerationInput): Promise<ImageGenerationOutput>;
}

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (character) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    '"': "&quot;",
  })[character] ?? character);
}

function wrap(value: string, max = 34) {
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

export class DeterministicLocalImageProvider
implements ImageGenerationProvider {
  readonly name = "local-deterministic";
  readonly mode = "local" as const;
  readonly model = "traction-carbon-lime-svg-v1";

  async generate(input: ImageGenerationInput): Promise<ImageGenerationOutput> {
    const primary = input.colors[0] ?? "#C7E85B";
    const background = input.colors[1] ?? "#10110D";
    const headlineLines = wrap(input.headline);
    const headline = headlineLines
      .map(
        (line, index) =>
          `<text x="72" y="${176 + index * 64}" fill="#F3F5EC" font-family="Arial, sans-serif" font-size="56" font-weight="700">${escapeXml(line)}</text>`,
      )
      .join("");
    const signature = createHash("sha256")
      .update(`${input.prompt}:${input.seed}`)
      .digest("hex")
      .slice(0, 12);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${input.width}" height="${input.height}" viewBox="0 0 ${input.width} ${input.height}">
<rect width="100%" height="100%" fill="${background}"/>
<rect x="32" y="32" width="${input.width - 64}" height="${input.height - 64}" rx="8" fill="none" stroke="#344018" stroke-width="2"/>
<circle cx="${input.width - 122}" cy="118" r="48" fill="${primary}"/>
<text x="72" y="92" fill="${primary}" font-size="22" font-family="monospace">TRACTION / LOCAL MOCK</text>
${headline}
<text x="72" y="${390 + Math.max(0, headlineLines.length - 1) * 36}" fill="#B8BDAE" font-family="Arial, sans-serif" font-size="28">${escapeXml(input.subhead.slice(0, 92))}</text>
<rect x="72" y="${input.height - 128}" width="210" height="54" rx="6" fill="${primary}"/>
<text x="94" y="${input.height - 92}" fill="#10110D" font-family="Arial, sans-serif" font-size="22" font-weight="700">${escapeXml(input.cta)}</text>
<text x="${input.width - 230}" y="${input.height - 88}" fill="#737968" font-size="16" font-family="monospace">${signature}</text>
</svg>`;
    const imageDataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
    return {
      imageDataUrl,
      mediaType: "image/svg+xml",
      width: input.width,
      height: input.height,
      provider: this.name,
      providerMode: this.mode,
      model: this.model,
      seed: input.seed,
      options: { deterministic: true, signature },
    };
  }
}

const cloudflareResponseSchema = z.object({
  success: z.boolean(),
  result: z.object({ image: z.string().min(1) }).optional(),
  errors: z.array(z.object({ message: z.string().optional() })).optional(),
});

export class CloudflareWorkersAiProvider implements ImageGenerationProvider {
  readonly name = "cloudflare-workers-ai";
  readonly mode = "live" as const;
  readonly model: string;

  constructor(
    private readonly accountId: string,
    private readonly apiToken: string,
    model = "@cf/black-forest-labs/flux-1-schnell",
    private readonly fetchImpl: typeof fetch = fetch,
  ) {
    this.model = model;
  }

  async generate(input: ImageGenerationInput): Promise<ImageGenerationOutput> {
    const response = await this.fetchImpl(
      `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/ai/run/${this.model}`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${this.apiToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          prompt: input.prompt.slice(0, 2_048),
          seed: input.seed,
          steps: 4,
        }),
        signal: AbortSignal.timeout(45_000),
      },
    );
    const payload = cloudflareResponseSchema.parse(await response.json());
    if (!response.ok || !payload.success || !payload.result?.image) {
      throw new Error(
        payload.errors?.[0]?.message ?? "Cloudflare image generation failed.",
      );
    }
    return {
      imageDataUrl: `data:image/png;base64,${payload.result.image}`,
      mediaType: "image/png",
      width: input.width,
      height: input.height,
      provider: this.name,
      providerMode: this.mode,
      model: this.model,
      seed: input.seed,
      options: { steps: 4 },
    };
  }
}

export function createImageGenerationProvider(
  env: Record<string, string | undefined> = process.env,
): ImageGenerationProvider {
  const requested = env.IMAGE_GENERATION_PROVIDER;
  if (requested === "local") return new DeterministicLocalImageProvider();
  if (env.CF_ACCOUNT_ID && env.CLOUDFLARE_AI_API_TOKEN) {
    return new CloudflareWorkersAiProvider(
      env.CF_ACCOUNT_ID,
      env.CLOUDFLARE_AI_API_TOKEN,
      env.CLOUDFLARE_AI_MODEL,
    );
  }
  if (requested === "cloudflare") {
    throw new Error(
      "Cloudflare generation requires CF_ACCOUNT_ID and CLOUDFLARE_AI_API_TOKEN.",
    );
  }
  return new DeterministicLocalImageProvider();
}
