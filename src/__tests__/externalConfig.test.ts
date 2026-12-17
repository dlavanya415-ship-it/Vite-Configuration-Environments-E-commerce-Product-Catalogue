import { describe, expect, it } from 'vitest';
import { ConfigValidationError, loadAppConfig } from '@config/appConfig';
import { ConfigSecurityError, parseDevPort } from '@config/envGuard';

describe('Externalized configuration loader and bounds enforcement', () => {
  it('loads defaults cleanly when externalized environment variables are omitted', () => {
    const cfg = loadAppConfig({ MODE: 'development' });
    expect(cfg.appName).toBe('Morrow Objects');
    expect(cfg.recordCount).toBe(15_000);
    expect(cfg.pageSize).toBe(24);
    expect(cfg.currency).toBe('USD');
    expect(cfg.environment).toBe('development');
  });

  it('parses valid externalized staging and production overrides', () => {
    const cfg = loadAppConfig({
      MODE: 'staging',
      VITE_APP_NAME: 'Morrow Staging',
      VITE_RECORD_COUNT: '20000',
      VITE_PAGE_SIZE: '48',
      VITE_CATALOG_CURRENCY: 'EUR',
    });
    expect(cfg.appName).toBe('Morrow Staging');
    expect(cfg.recordCount).toBe(20_000);
    expect(cfg.pageSize).toBe(48);
    expect(cfg.currency).toBe('EUR');
    expect(cfg.environment).toBe('staging');
  });

  it('throws ConfigValidationError for out-of-range or malformed configuration overrides', () => {
    expect(() =>
      loadAppConfig({ VITE_RECORD_COUNT: '99999' }),
    ).toThrow(ConfigValidationError);

    expect(() =>
      loadAppConfig({ VITE_PAGE_SIZE: '0' }),
    ).toThrow(ConfigValidationError);

    expect(() =>
      loadAppConfig({ VITE_APP_NAME: '<img src=x>' }),
    ).toThrow(ConfigValidationError);

    expect(() =>
      loadAppConfig({ VITE_CATALOG_CURRENCY: 'XYZ' }),
    ).toThrow(ConfigValidationError);
  });

  it('validates dev port bounds cleanly', () => {
    expect(parseDevPort(undefined)).toBe(3000);
    expect(parseDevPort('4173')).toBe(4173);
    expect(() => parseDevPort('80')).toThrow(ConfigSecurityError);
    expect(() => parseDevPort('70000')).toThrow(ConfigSecurityError);
    expect(() => parseDevPort('3000\n')).toThrow(ConfigSecurityError);
  });
});
