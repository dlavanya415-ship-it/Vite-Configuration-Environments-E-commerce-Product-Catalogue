export class ConfigSecurityError extends Error {
  public readonly offendingKey?: string;

  constructor(message: string, offendingKey?: string) {
    super(message);
    this.name = 'ConfigSecurityError';
    this.offendingKey = offendingKey;
  }
}

const SECRET_KEY_PATTERN =
  /(secret|password|passwd|private_key|api_key|apikey|access_key|auth_key|token|credential|jwt|bearer|signing_key)/i;

const SECRET_VALUE_PATTERN =
  /^(sk-[a-zA-Z0-9_-]{12,}|sk_live_[a-zA-Z0-9]+|AIza[0-9A-Za-z_-]{20,}|ghp_[0-9A-Za-z]{20,}|github_pat_[0-9A-Za-z_]{20,}|xox[baprs]-[0-9A-Za-z-]+|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]+ PRIVATE KEY-----)/;

const CONTROL_CHAR_PATTERN = /[\u0000-\u001F\u007F]/;

export interface EnvValidationResult {
  valid: boolean;
  errors: Array<{ key: string; reason: string }>;
}

/**
 * Inspects all VITE_* keys and values before Vite bundles or the app boots.
 * Rejects secret-like key names, secret-like token prefixes, and control characters.
 * Never echoes back the offending value to avoid leaking sensitive strings into logs.
 */
export function validateViteEnvRecord(
  env: Record<string, unknown>,
): EnvValidationResult {
  const errors: Array<{ key: string; reason: string }> = [];

  for (const [key, rawValue] of Object.entries(env)) {
    if (!key.startsWith('VITE_')) {
      continue;
    }

    if (SECRET_KEY_PATTERN.test(key)) {
      errors.push({
        key,
        reason: `Client-exposed key "${key}" matches a restricted secret identifier pattern.`,
      });
      continue;
    }

    if (typeof rawValue !== 'string') {
      continue;
    }

    const trimmed = rawValue.trim();
    if (CONTROL_CHAR_PATTERN.test(rawValue)) {
      errors.push({
        key,
        reason: `Environment variable "${key}" contains disallowed control or newline characters.`,
      });
    }

    if (SECRET_VALUE_PATTERN.test(trimmed)) {
      errors.push({
        key,
        reason: `Environment variable "${key}" contains a value matching a credential/token prefix.`,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function assertSafeViteEnv(env: Record<string, unknown>): void {
  const result = validateViteEnvRecord(env);
  if (!result.valid) {
    const first = result.errors[0];
    throw new ConfigSecurityError(
      `Security policy violation in environment configuration: ${first.reason}`,
      first.key,
    );
  }
}

export function parseDevPort(rawPort: string | undefined, fallback = 3000): number {
  if (rawPort === undefined || rawPort.trim() === '') {
    return fallback;
  }
  if (CONTROL_CHAR_PATTERN.test(rawPort) || !/^\d{4,5}$/.test(rawPort.trim())) {
    throw new ConfigSecurityError(
      'Invalid APP_DEV_PORT: expected an integer port between 1024 and 65535.',
      'APP_DEV_PORT',
    );
  }
  const parsed = Number.parseInt(rawPort.trim(), 10);
  if (parsed < 1024 || parsed > 65535) {
    throw new ConfigSecurityError(
      'Out-of-range APP_DEV_PORT: port must be between 1024 and 65535.',
      'APP_DEV_PORT',
    );
  }
  return parsed;
}
