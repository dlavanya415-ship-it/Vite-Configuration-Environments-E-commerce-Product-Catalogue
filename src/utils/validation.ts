export type ValidationErrorCode =
  | 'CONTROL_CHARACTER'
  | 'HTML_BRACKET'
  | 'MAX_LENGTH'
  | 'INVALID_NUMBER'
  | 'OUT_OF_RANGE'
  | 'INVALID_RANGE'
  | 'INVALID_TYPE';

export class InputValidationError extends Error {
  public readonly code: ValidationErrorCode;
  public readonly field: string;

  constructor(code: ValidationErrorCode, field: string, message: string) {
    super(message);
    this.name = 'InputValidationError';
    this.code = code;
    this.field = field;
  }
}

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: InputValidationError };

export const INPUT_LIMITS = {
  SEARCH_MAX_LENGTH: 80,
  PRICE_MIN: 0,
  PRICE_MAX: 100_000,
  PAGE_MIN: 1,
  PAGE_SIZE_MIN: 1,
  PAGE_SIZE_MAX: 100,
  RECORD_COUNT_MIN: 1,
  RECORD_COUNT_MAX: 50_000,
} as const;

// Matches CR (\r), LF (\n), null bytes, and all C0/DEL control characters
const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;
const CONTROL_CHAR_GLOBAL_REGEX = /[\u0000-\u001F\u007F]/g;
const HTML_ANGLE_BRACKET_REGEX = /[<>]/;

export function stripControlCharacters(value: string): string {
  return value.replace(CONTROL_CHAR_GLOBAL_REGEX, '');
}

export function validateSearchQuery(raw: unknown): ValidationResult<string> {
  if (typeof raw !== 'string') {
    return {
      ok: false,
      error: new InputValidationError(
        'INVALID_TYPE',
        'search',
        'Search query must be a plain text string.',
      ),
    };
  }

  if (CONTROL_CHAR_REGEX.test(raw)) {
    return {
      ok: false,
      error: new InputValidationError(
        'CONTROL_CHARACTER',
        'search',
        'Search input cannot include line breaks or control characters.',
      ),
    };
  }

  if (HTML_ANGLE_BRACKET_REGEX.test(raw)) {
    return {
      ok: false,
      error: new InputValidationError(
        'HTML_BRACKET',
        'search',
        'Angle brackets (< or >) are not permitted in search queries.',
      ),
    };
  }

  if (raw.length > INPUT_LIMITS.SEARCH_MAX_LENGTH) {
    return {
      ok: false,
      error: new InputValidationError(
        'MAX_LENGTH',
        'search',
        `Search query cannot exceed ${INPUT_LIMITS.SEARCH_MAX_LENGTH} characters.`,
      ),
    };
  }

  return { ok: true, value: raw.trim() };
}

export function validatePriceInput(
  raw: unknown,
  field: 'minPrice' | 'maxPrice',
): ValidationResult<number | null> {
  if (raw === '' || raw === null || raw === undefined) {
    return { ok: true, value: null };
  }

  if (typeof raw !== 'string' && typeof raw !== 'number') {
    return {
      ok: false,
      error: new InputValidationError(
        'INVALID_TYPE',
        field,
        'Price bound must be numeric.',
      ),
    };
  }

  const str = String(raw);
  if (CONTROL_CHAR_REGEX.test(str)) {
    return {
      ok: false,
      error: new InputValidationError(
        'CONTROL_CHARACTER',
        field,
        'Price input cannot include control or newline characters.',
      ),
    };
  }

  if (HTML_ANGLE_BRACKET_REGEX.test(str)) {
    return {
      ok: false,
      error: new InputValidationError(
        'HTML_BRACKET',
        field,
        'Angle brackets are not permitted in price filters.',
      ),
    };
  }

  const trimmed = str.trim();
  if (trimmed === '') {
    return { ok: true, value: null };
  }

  if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) {
    return {
      ok: false,
      error: new InputValidationError(
        'INVALID_NUMBER',
        field,
        'Enter a valid non-negative price (up to two decimal places).',
      ),
    };
  }

  const parsed = Number(trimmed);
  if (
    !Number.isFinite(parsed) ||
    parsed < INPUT_LIMITS.PRICE_MIN ||
    parsed > INPUT_LIMITS.PRICE_MAX
  ) {
    return {
      ok: false,
      error: new InputValidationError(
        'OUT_OF_RANGE',
        field,
        `Price must be between ${INPUT_LIMITS.PRICE_MIN} and ${INPUT_LIMITS.PRICE_MAX.toLocaleString()}.`,
      ),
    };
  }

  return { ok: true, value: parsed };
}

export function validatePriceRange(
  minPrice: number | null,
  maxPrice: number | null,
): ValidationResult<{ minPrice: number | null; maxPrice: number | null }> {
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    return {
      ok: false,
      error: new InputValidationError(
        'INVALID_RANGE',
        'priceRange',
        'Minimum price cannot exceed maximum price.',
      ),
    };
  }
  return { ok: true, value: { minPrice, maxPrice } };
}

export function validatePaginationBounds(
  page: number,
  pageSize: number,
): ValidationResult<{ page: number; pageSize: number }> {
  if (!Number.isInteger(page) || page < INPUT_LIMITS.PAGE_MIN) {
    return {
      ok: false,
      error: new InputValidationError(
        'OUT_OF_RANGE',
        'page',
        `Page number must be an integer >= ${INPUT_LIMITS.PAGE_MIN}.`,
      ),
    };
  }

  if (
    !Number.isInteger(pageSize) ||
    pageSize < INPUT_LIMITS.PAGE_SIZE_MIN ||
    pageSize > INPUT_LIMITS.PAGE_SIZE_MAX
  ) {
    return {
      ok: false,
      error: new InputValidationError(
        'OUT_OF_RANGE',
        'pageSize',
        `Page size must be between ${INPUT_LIMITS.PAGE_SIZE_MIN} and ${INPUT_LIMITS.PAGE_SIZE_MAX}.`,
      ),
    };
  }

  return { ok: true, value: { page, pageSize } };
}

export function validateRecordCountBound(count: number): ValidationResult<number> {
  if (
    !Number.isInteger(count) ||
    count < INPUT_LIMITS.RECORD_COUNT_MIN ||
    count > INPUT_LIMITS.RECORD_COUNT_MAX
  ) {
    return {
      ok: false,
      error: new InputValidationError(
        'OUT_OF_RANGE',
        'recordCount',
        `Record count must be an integer between ${INPUT_LIMITS.RECORD_COUNT_MIN} and ${INPUT_LIMITS.RECORD_COUNT_MAX.toLocaleString()}.`,
      ),
    };
  }
  return { ok: true, value: count };
}

export function isSafeAssetPath(url: string): boolean {
  if (typeof url !== 'string' || url.trim() === '' || CONTROL_CHAR_REGEX.test(url)) {
    return false;
  }
  const trimmed = url.trim().toLowerCase();
  if (
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.startsWith('data:text/html')
  ) {
    return false;
  }
  return (
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('https://')
  );
}
