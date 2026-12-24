import type { InspectHarnessAccountInput } from "@codexhost/harness-adapter";
import type { HarnessAccountSnapshot } from "@codexhost/shared-contracts";

import {
  fetchGrokAccount,
  type GrokCreditsSnapshot,
  type UnifiedQuotaCache,
} from "./grok-credits.js";

export interface GrokQuotaDependencies {
  fetchCredits?(input: { environment?: NodeJS.ProcessEnv }): Promise<GrokCreditsSnapshot | null>;
  fetchAccount?(input: {
    allowCredentialRefresh?: boolean;
    command?: string;
    environment?: NodeJS.ProcessEnv;
    signal?: AbortSignal;
  }): Promise<HarnessAccountSnapshot | null>;
}

export interface GrokQuotaControllerOptions {
  command?: string;
  environment?: NodeJS.ProcessEnv;
  dependencies: GrokQuotaDependencies;
  effectiveEnvironment: () => Promise<NodeJS.ProcessEnv | undefined>;
  isClosed: () => boolean;
}

/** Shares one unified quota snapshot between account checks and Composer reads. */
export class GrokQuotaController {
  readonly #options: GrokQuotaControllerOptions;
  readonly #accountAbort = new AbortController();
  #creditsRefresh: Promise<GrokCreditsSnapshot | null> | null = null;
  #creditsGeneration = 0;
  #unifiedQuota: UnifiedQuotaCache = {};

  constructor(options: GrokQuotaControllerOptions) {
    this.#options = options;
  }

  invalidate(): void {
    this.#unifiedQuota = {};
    this.#creditsRefresh = null;
    this.#creditsGeneration++;
  }

  close(): void {
    this.#accountAbort.abort();
    this.invalidate();
  }

  async inspectAccount(input?: InspectHarnessAccountInput): Promise<HarnessAccountSnapshot | null> {
    if (this.#options.isClosed()) return null;
    const generation = this.#creditsGeneration;
    const effectiveEnv = await this.#options.effectiveEnvironment();
    if (generation !== this.#creditsGeneration) return null;
    const account = await (this.#options.dependencies.fetchAccount ?? fetchGrokAccount)({
      unifiedCache: this.#unifiedQuota,
      ...(input?.allowCredentialRefresh === false ? { allowCredentialRefresh: false } : {}),
      ...(this.#options.command ? { command: this.#options.command } : {}),
      ...(effectiveEnv ? { environment: effectiveEnv } : {}),
      signal: this.#accountAbort.signal,
    });
    if (generation !== this.#creditsGeneration) return null;
    if (!account?.credits) return account;
    const credits = { ...account.credits };
    delete credits.productUsage;
    return { ...account, credits };
  }

  credits(): GrokCreditsSnapshot | null {
    const login = this.#unifiedQuota.entry?.unified;
    if (login && (Date.now() >= login.until || !login.isCurrent())) delete this.#unifiedQuota.entry;
    return this.#unifiedQuota.entry?.snapshot ?? null;
  }

  refreshCredits(): Promise<GrokCreditsSnapshot | null> {
    if (this.#options.isClosed()) return Promise.resolve(null);
    if (this.#creditsRefresh) return this.#creditsRefresh;
    const task = this.#loadCredits().finally(() => {
      if (this.#creditsRefresh === task) {
        this.#creditsRefresh = null;
      }
    });
    this.#creditsRefresh = task;
    return task;
  }

  scheduleCreditsRefresh(): void {
    void this.refreshCredits();
  }

  async refreshTurnCredits(): Promise<boolean> {
    // credits() drops an expired snapshot. Compare against what Composer last saw.
    const before = this.#unifiedQuota.entry?.snapshot ?? null;
    await this.refreshCredits();
    return this.credits() !== before;
  }

  async #loadCredits(): Promise<GrokCreditsSnapshot | null> {
    const generation = this.#creditsGeneration;
    try {
      const effectiveEnv = await this.#options.effectiveEnvironment();
      if (generation !== this.#creditsGeneration || this.#options.isClosed()) return null;
      const cache = this.#unifiedQuota;
      const input = effectiveEnv ? { environment: effectiveEnv } : {};
      if (this.#options.dependencies.fetchCredits) {
        const snapshot = await this.#options.dependencies.fetchCredits(input);
        if (snapshot) cache.entry = { snapshot };
      } else {
        await fetchGrokAccount({
          ...input,
          ...(this.#options.command ? { command: this.#options.command } : {}),
          unifiedCache: cache,
          includePlan: false,
          signal: this.#accountAbort.signal,
        });
      }
    } catch {
      // Optional telemetry cannot fail a Turn.
    }
    if (generation !== this.#creditsGeneration || this.#options.isClosed()) return null;
    return this.credits();
  }
}
