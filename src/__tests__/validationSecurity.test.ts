import { describe, expect, it } from 'vitest';
import {
  assertSafeViteEnv,
  ConfigSecurityError,
  validateViteEnvRecord,
} from '@config/envGuard';
import {
  isSafeAssetPath,
  stripControlCharacters,
  validatePaginationBounds,
  validatePriceInput,
  validatePriceRange,
  validateRecordCountBound,
  validateSearchQuery,
} from '@utils/validation';

describe('Security & strict input validation guards', () => {
  it('rejects CR, LF, null byte, and ASCII control characters in search queries', () => {
    const crResult = validateSearchQuery('lamp\rX-Injected: true');
    expect(crResult.ok).toBe(false);
    if (!crResult.ok) {
      expect(crResult.error.code).toBe('CONTROL_CHARACTER');
    }

    const lfResult = validateSearchQuery('speaker\nSet-Cookie: bad=1');
    expect(lfResult.ok).toBe(false);

    const nullByteResult = validateSearchQuery('ceramic\u0000');
    expect(nullByteResult.ok).toBe(false);

    expect(stripControlCharacters('hello\r\n\u0007world')).toBe('helloworld');
  });

  it('rejects HTML angle brackets (< and >) in search and price inputs', () => {
    const scriptQuery = validateSearchQuery('<script>alert(1)</script>');
    expect(scriptQuery.ok).toBe(false);
    if (!scriptQuery.ok) {
      expect(scriptQuery.error.code).toBe('HTML_BRACKET');
    }

    const closingBracket = validateSearchQuery('lamp > 100');
    expect(closingBracket.ok).toBe(false);

    const priceHtml = validatePriceInput('<b>100</b>', 'minPrice');
    expect(priceHtml.ok).toBe(false);
  });

  it('rejects out-of-range search length, prices, page sizes, and record counts', () => {
    const longQuery = validateSearchQuery('a'.repeat(81));
    expect(longQuery.ok).toBe(false);

    const negativePrice = validatePriceInput('-10', 'minPrice');
    expect(negativePrice.ok).toBe(false);

    const hugePrice = validatePriceInput('100001', 'maxPrice');
    expect(hugePrice.ok).toBe(false);

    const invertedRange = validatePriceRange(500, 100);
    expect(invertedRange.ok).toBe(false);

    expect(validatePaginationBounds(0, 24).ok).toBe(false);
    expect(validatePaginationBounds(1, 101).ok).toBe(false);
    expect(validateRecordCountBound(0).ok).toBe(false);
    expect(validateRecordCountBound(50_001).ok).toBe(false);
  });

  it('blocks unsafe javascript: and data:text/html URLs while allowing safe relative/image paths', () => {
    expect(isSafeAssetPath('/assets/images/hero.jpg')).toBe(true);
    expect(isSafeAssetPath('data:image/svg+xml;base64,PHN2Zz4=')).toBe(true);
    expect(isSafeAssetPath('javascript:alert(1)')).toBe(false);
    expect(isSafeAssetPath('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeAssetPath('vbscript:msgbox(1)')).toBe(false);
  });

  it('rejects secret-like VITE_ environment keys and credential-prefixed values', () => {
    const safeCheck = validateViteEnvRecord({
      VITE_APP_NAME: 'Morrow Objects',
      VITE_RECORD_COUNT: '15000',
      VITE_PAGE_SIZE: '24',
      GEMINI_API_KEY: 'server-only-key-ignored-by-vite-guard',
    });
    expect(safeCheck.valid).toBe(true);

    expect(() =>
      assertSafeViteEnv({
        VITE_API_KEY: 'test-value',
      }),
    ).toThrow(ConfigSecurityError);

    expect(() =>
      assertSafeViteEnv({
        VITE_STRIPE_SECRET: 'anything',
      }),
    ).toThrow(ConfigSecurityError);

    expect(() =>
      assertSafeViteEnv({
        VITE_PUBLIC_LABEL: 'sk-test1234567890abcdef',
      }),
    ).toThrow(ConfigSecurityError);

    expect(() =>
      assertSafeViteEnv({
        VITE_APP_NAME: 'Bad\nName',
      }),
    ).toThrow(ConfigSecurityError);
  });
});
