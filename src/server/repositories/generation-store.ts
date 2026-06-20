import type {
  ActivityEvent,
  GeneratedCreative,
  GenerationJob,
} from "@/server/domain/generation";

type StoreData = {
  jobs: Map<string, GenerationJob>;
  creatives: Map<string, GeneratedCreative>;
  activity: ActivityEvent[];
};

const globalStore = globalThis as typeof globalThis & {
  __tractionGenerationStore?: StoreData;
};

const data: StoreData = globalStore.__tractionGenerationStore ?? {
  jobs: new Map(),
  creatives: new Map(),
  activity: [],
};

if (process.env.NODE_ENV !== "production") {
  globalStore.__tractionGenerationStore = data;
}

export class GenerationStore {
  saveJob(job: GenerationJob) {
    data.jobs.set(job.id, structuredClone(job));
    return job;
  }

  getJob(id: string, ownerId: string) {
    const job = data.jobs.get(id);
    if (!job || job.ownerId !== ownerId) return undefined;
    return structuredClone(job);
  }

  saveCreative(creative: GeneratedCreative) {
    data.creatives.set(creative.id, structuredClone(creative));
    return creative;
  }

  getCreative(id: string, ownerId: string) {
    const creative = data.creatives.get(id);
    if (!creative || creative.ownerId !== ownerId) return undefined;
    return structuredClone(creative);
  }

  getCreatives(ids: string[], ownerId: string) {
    return ids.flatMap((id) => {
      const creative = this.getCreative(id, ownerId);
      return creative ? [creative] : [];
    });
  }

  addActivity(event: ActivityEvent) {
    data.activity.unshift(structuredClone(event));
    data.activity = data.activity.slice(0, 250);
    return event;
  }

  getActivity(ownerId: string) {
    return data.activity
      .filter((event) => event.ownerId === ownerId)
      .map((event) => structuredClone(event));
  }
}

export const generationStore = new GenerationStore();
