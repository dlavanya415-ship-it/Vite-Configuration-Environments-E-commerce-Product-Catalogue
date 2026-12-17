import { assertSafeViteEnv } from '@config/envGuard';

export type AppEnvironment = 'development' | 'staging' | 'production';
export type CatalogCurrency = 'USD' | 'EUR' | 'GBP';

export interface AppConfig {
  appName: string;
  recordCount: number;
  pageSize: number;
  currency: CatalogCurrency;
  environment: AppEnvironment;
}

export class ConfigValidationError extends Error {
  public readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.name = 'ConfigValidationError';
    this.field = field;
  }
}

export const CONFIG_LIMITS = {
  MIN_RECORD_COUNT: 1,
  MAX_RECORD_COUNT: 50_000,
  DEFAULT_RECORD_COUNT: 15_000,
  MIN_PAGE_SIZE: 1,
  MAX_PAGE_SIZE: 100,
  DEFAULT_PAGE_SIZE: 24,
  MAX_APP_NAME_LENGTH: 60,
} as const;

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;
const HTML_ANGLE_REGEX = /[<>]/;
const SUPPORTED_CURRENCIES: readonly CatalogCurrency[] = ['USD', 'EUR', 'GBP'];

function parseEnvironment(rawMode: unknown): AppEnvironment {
  if (rawMode === 'staging' || rawMode === 'production' || rawMode === 'development') {
    return rawMode;
  }
  return 'development';
}

function parseBoundedInt(
  raw: unknown,
  field: string,
  min: number,
  max: number,
  fallback: number,
): number {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return fallback;
  }
  const str = String(raw).trim();
  if (CONTROL_CHAR_REGEX.test(str) || !/^-?\d+$/.test(str)) {
    throw new ConfigValidationError(
      field,
      `Configuration "${field}" must be a valid integer.`,
    );
  }
  const num = Number.parseInt(str, 10);
  if (!Number.isSafeInteger(num) || num < min || num > max) {
    throw new ConfigValidationError(
      field,
      `Configuration "${field}" must be between ${min.toLocaleString()} and ${max.toLocaleString()}.`,
    );
  }
  return num;
}

function parseAppName(raw: unknown): string {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return 'Morrow Objects';
  }
  const str = String(raw);
  if (CONTROL_CHAR_REGEX.test(str)) {
    throw new ConfigValidationError(
      'VITE_APP_NAME',
      'Application name cannot contain control or newline characters.',
    );
  }
  if (HTML_ANGLE_REGEX.test(str)) {
    throw new ConfigValidationError(
      'VITE_APP_NAME',
      'Application name cannot contain HTML angle brackets.',
    );
  }
  const trimmed = str.trim();
  if (trimmed.length === 0 || trimmed.length > CONFIG_LIMITS.MAX_APP_NAME_LENGTH) {
    throw new ConfigValidationError(
      'VITE_APP_NAME',
      `Application name must be between 1 and ${CONFIG_LIMITS.MAX_APP_NAME_LENGTH} characters.`,
    );
  }
  return trimmed;
}

function parseCurrency(raw: unknown): CatalogCurrency {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return 'USD';
  }
  const upper = String(raw).trim().toUpperCase();
  if (!SUPPORTED_CURRENCIES.includes(upper as CatalogCurrency)) {
    throw new ConfigValidationError(
      'VITE_CATALOG_CURRENCY',
      `Unsupported currency. Allowed values: ${SUPPORTED_CURRENCIES.join(', ')}.`,
    );
  }
  return upper as CatalogCurrency;
}

export function loadAppConfig(
  rawEnv: Record<string, unknown> = import.meta.env as Record<string, unknown>,
): AppConfig {
  assertSafeViteEnv(rawEnv);

  const environment = parseEnvironment(rawEnv.MODE ?? rawEnv.APP_ENV);
  const appName = parseAppName(rawEnv.VITE_APP_NAME);
  const recordCount = parseBoundedInt(
    rawEnv.VITE_RECORD_COUNT,
    'VITE_RECORD_COUNT',
    CONFIG_LIMITS.MIN_RECORD_COUNT,
    CONFIG_LIMITS.MAX_RECORD_COUNT,
    CONFIG_LIMITS.DEFAULT_RECORD_COUNT,
  );
  const pageSize = parseBoundedInt(
    rawEnv.VITE_PAGE_SIZE,
    'VITE_PAGE_SIZE',
    CONFIG_LIMITS.MIN_PAGE_SIZE,
    CONFIG_LIMITS.MAX_PAGE_SIZE,
    CONFIG_LIMITS.DEFAULT_PAGE_SIZE,
  );
  const currency = parseCurrency(rawEnv.VITE_CATALOG_CURRENCY);

  return {
    appName,
    recordCount,
    pageSize,
    currency,
    environment,
  };
}
