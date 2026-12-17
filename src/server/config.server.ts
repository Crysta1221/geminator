/**
 * Server configuration, constants, and environment variable loading (server-only).
 * Environment variables are read from `process.env` (populated on Cloudflare Workers via `nodejs_compat`).
 */

/** Evaluation thresholds (per DESIGN.md). */
export const THRESHOLDS = {
  /** Return `invalid` when `askable` (noul) is below this value. */
  askableMin: 0.3,
  /** Return `correct` when `same` is highest in `guess` (choice) and confidence >= this value. */
  guessSameConfidenceMin: 0.6,
  /** Return `close` when `close` is highest in `guess` (choice) and confidence >= this value (avoid marking wild guesses as close). */
  guessCloseConfidenceMin: 0.6,
} as const;

export const DEFAULT_DECISIONS_MODEL = "gemini-decision-2";
export const DEFAULT_TEXT_MODEL = "gemini-3.5-flash-lite";

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function getServerApiKey(): string | undefined {
  return readEnv("GEMINI_API_KEY");
}

/**
 * Use the request's `apiKey` if provided; otherwise fall back to `process.env.GEMINI_API_KEY`.
 * Throws `Error("missing_api_key")` if neither is available.
 */
export function resolveApiKey(requestApiKey?: string): string {
  const fromRequest = requestApiKey?.trim();
  if (fromRequest) {
    return fromRequest;
  }
  const fromEnv = getServerApiKey();
  if (fromEnv) {
    return fromEnv;
  }
  throw new Error("missing_api_key");
}

export function getDecisionsModel(version?: "1" | "2"): string {
  if (version) return "gemini-decision-" + version;
  return readEnv("DECISIONS_MODEL") ?? DEFAULT_DECISIONS_MODEL;
}

export function getTextModel(): string {
  return readEnv("TEXT_MODEL") ?? DEFAULT_TEXT_MODEL;
}

/**
 * Parse the primary public site origin from a `DOMAINS` env value.
 * Supports comma-separated domains, bare hostnames, and trailing slashes.
 */
export function parsePrimaryDomain(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const first = raw
    .split(",")
    .map((part) => part.trim())
    .find((part) => part.length > 0);
  if (!first) return undefined;
  const withProtocol = /^https?:\/\//i.test(first) ? first : `https://${first}`;
  return withProtocol.replace(/\/+$/, "");
}

export function getSiteUrl(): string | undefined {
  return parsePrimaryDomain(readEnv("DOMAINS"));
}
