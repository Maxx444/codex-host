import path from "node:path";

import type { InspectHarnessAccountInput } from "@codexhost/harness-adapter";
import type { HarnessAccountSnapshot } from "@codexhost/shared-contracts";

import {
  authVersion,
  fetchGrokAccount,
  resolveGrokHome,
  type FetchGrokAccountInput,
  type GrokCreditsSnapshot,
  type UnifiedQuotaCache,
} from "./grok-credits.js";

interface GrokQuotaHost {
  closed(): boolean;
  environment(): NodeJS.ProcessEnv | undefined;
  command(): string | undefined;
  signal(): AbortSignal;
  effectiveEnvironment(): Promise<NodeJS.ProcessEnv | undefined>;
  fetchAccount?: (input: FetchGrokAccountInput) => Promise<HarnessAccountSnapshot | null>;
  fetchCredits?: (input: {
    environment?: NodeJS.ProcessEnv;
  }) => Promise<GrokCreditsSnapshot | null>;
  sessions(): Iterable<{ notifyCreditsChanged(): void }>;
  hasSessions(): boolean;
}

/** Owns the shared Grok quota snapshot used by account checks and Composer reads. */
export class GrokQuota {
  readonly #host: GrokQuotaHost;
  #cache: UnifiedQuotaCache = {};
  #refresh: Promise<GrokCreditsSnapshot | null> | null = null;
  #generation = 0;
  #loginCheck: NodeJS.Timeout | undefined;

  constructor(host: GrokQuotaHost) {
    this.#host = host;
  }

  accountCacheVersion(): string | null {
    return authVersion(
      path.join(resolveGrokHome(this.#host.environment() ?? process.env), "auth.json"),
    );
  }

  invalidate(): void {
    clearInterval(this.#loginCheck);
    this.#loginCheck = undefined;
    this.#cache = {};
    this.#refresh = null;
    this.#generation++;
  }

  credits(): GrokCreditsSnapshot | null {
    const login = this.#cache.entry?.unified;
    if (login && (Date.now() >= login.until || !login.isCurrent())) delete this.#cache.entry;
    return this.#cache.entry?.snapshot ?? null;
  }

  async inspectAccount(input?: InspectHarnessAccountInput): Promise<HarnessAccountSnapshot | null> {
    if (this.#host.closed()) return null;
    const generation = this.#generation;
    const effectiveEnv = await this.#host.effectiveEnvironment();
    if (generation !== this.#generation) return null;
    const account = await (this.#host.fetchAccount ?? fetchGrokAccount)({
      unifiedCache: this.#cache,
      signal: this.#host.signal(),
      ...(input?.allowCredentialRefresh === false ? { allowCredentialRefresh: false } : {}),
      ...(this.#host.command() ? { command: this.#host.command()! } : {}),
      ...(effectiveEnv ? { environment: effectiveEnv } : {}),
    });
    if (generation !== this.#generation) return null;
    this.watch();
    if (!account?.credits) return account;
    const credits = { ...account.credits };
    delete credits.productUsage;
    return { ...account, credits };
  }

  refreshCredits(): Promise<GrokCreditsSnapshot | null> {
    if (this.#host.closed()) return Promise.resolve(null);
    if (this.#refresh) return this.#refresh;
    const task = this.#loadCredits().finally(() => {
      if (this.#refresh === task) this.#refresh = null;
    });
    this.#refresh = task;
    return task;
  }

  async refreshTurnCredits(): Promise<boolean> {
    const cache = this.#cache;
    const before = cache.entry?.snapshot ?? null;
    await this.refreshCredits();
    while (cache === this.#cache && cache.refresh) await cache.refresh;
    return cache === this.#cache && this.credits() !== before;
  }

  watch(): void {
    this.#watchUnifiedLogin();
  }

  async #loadCredits(): Promise<GrokCreditsSnapshot | null> {
    const generation = this.#generation;
    try {
      const effectiveEnv = await this.#host.effectiveEnvironment();
      if (generation !== this.#generation || this.#host.closed()) return null;
      const cache = this.#cache;
      const input = effectiveEnv ? { environment: effectiveEnv } : {};
      if (this.#host.fetchCredits) {
        const snapshot = await this.#host.fetchCredits(input);
        if (snapshot && generation === this.#generation && !this.#host.closed()) {
          cache.entry = { snapshot };
        }
      } else {
        await fetchGrokAccount({
          ...input,
          ...(this.#host.command() ? { command: this.#host.command()! } : {}),
          unifiedCache: cache,
          includePlan: false,
          signal: this.#host.signal(),
        });
      }
    } catch {
      // Credits are optional account telemetry; keep the last good snapshot.
    }
    const snapshot = generation === this.#generation ? this.credits() : null;
    this.watch();
    return snapshot;
  }

  #watchUnifiedLogin(): void {
    const login = this.#cache.entry?.unified;
    if (!login || !this.#host.hasSessions() || this.#host.closed() || this.#loginCheck) return;
    this.#loginCheck = setInterval(() => {
      if (this.#host.hasSessions() && login.isCurrent()) return;
      clearInterval(this.#loginCheck);
      this.#loginCheck = undefined;
      if (!this.#host.hasSessions()) return;
      this.credits();
      for (const session of this.#host.sessions()) session.notifyCreditsChanged();
      this.#watchUnifiedLogin();
    }, 1_000).unref();
  }
}
