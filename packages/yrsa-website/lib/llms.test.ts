import { describe, expect, it } from 'vitest';

import { GET } from '@/app/llms.txt/route';

import { siteConfig } from './config';
import { buildLlmsTxt } from './llms';
import {
  beamRifleExperience,
  beamRifleRental,
  beamRifleTotals,
  facility,
  formatYen,
  hourlyFees,
  openingHoursLabel,
  shootingRange,
  visitInfo,
} from './shooting-range';

describe('llms.txt', () => {
  it('states the range facts that the pages show', () => {
    const text = buildLlmsTxt();
    expect(text.startsWith(`# ${siteConfig.name}\n`)).toBe(true);
    expect(text).toContain(`## ${shootingRange.name}`);
    expect(text).toContain(openingHoursLabel);
    expect(text).toContain(shootingRange.telephone);
    expect(text).toContain(formatYen(beamRifleRental.general));
    expect(text).toContain(visitInfo.payment);
    expect(text).toContain(visitInfo.wheelchair);
    for (const fee of hourlyFees) {
      expect(text).toContain(`${fee.category} 市内${formatYen(fee.resident)}・市外${formatYen(fee.nonResident)}`);
    }
    for (const total of beamRifleTotals) {
      expect(text).toContain(`${total.category} 市内${formatYen(total.resident)}・市外${formatYen(total.nonResident)}`);
    }
    for (const point of Object.values(beamRifleExperience)) expect(text).toContain(point);
    expect(text).toContain(facility.supplies);
    expect(text).toContain('祝日明けの最初の平日');
  });

  it('links only to pages on this site', () => {
    const links = [...buildLlmsTxt().matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]!);
    expect(links).toContain(`${siteConfig.baseUrl}/shooting-range/guide`);
    expect(links).toContain(`${siteConfig.baseUrl}/shooting-range/beam-rifle`);
    for (const link of links) expect(link.startsWith(`${siteConfig.baseUrl}/`)).toBe(true);
  });

  it('is served as UTF-8 plain text', async () => {
    const response = GET();
    expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    expect(await response.text()).toBe(buildLlmsTxt());
  });
});
