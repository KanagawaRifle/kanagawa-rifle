import { describe, expect, it } from 'vitest';

import { siteConfig } from './config';
import {
  beamRifleRental,
  beamRifleTotals,
  formatDate,
  formatTime,
  formatYen,
  hourlyFees,
  openingHoursLabel,
  priceRange,
  shootingRangePlaceId,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
  toInternationalPhone,
} from './shooting-range';

describe('shooting range facts', () => {
  it('formats times and fees for display', () => {
    expect(formatTime('08:30')).toBe('8:30');
    expect(formatTime('21:00')).toBe('21:00');
    expect(openingHoursLabel).toBe('8:30〜21:00');
    expect(formatYen(0)).toBe('無料');
    expect(formatYen(1200)).toBe('1,200円');
    expect(toInternationalPhone('046-833-6990')).toBe('+81-46-833-6990');
    expect(formatDate('2026-12-05')).toBe('2026年12月5日');
  });

  it('derives the structured price range from the published hourly fees', () => {
    const fees = hourlyFees.flatMap((fee) => [fee.resident, fee.nonResident]);
    expect(priceRange).toBe(`¥${Math.min(...fees)}〜¥${Math.max(...fees)}`);
  });

  it('describes the range on the site domain with machine-readable hours', () => {
    const place = shootingRangePlaceSchema();
    expect(place['@id']).toBe(shootingRangePlaceId);
    expect(place.url.startsWith(siteConfig.baseUrl)).toBe(true);
    // Google が勧める 16:9・4:3・1:1 の写真も添える
    expect(place.image).toHaveLength(4);
    for (const image of place.image) expect(image.startsWith(siteConfig.baseUrl)).toBe(true);
    expect(place.openingHoursSpecification[0]).toMatchObject({ opens: '08:30', closes: '21:00' });
    expect(place.openingHoursSpecification[0]).toMatchObject({ dayOfWeek: expect.not.arrayContaining(['Monday']) });
    expect(place.amenityFeature).toContainEqual(expect.objectContaining({ name: 'ビームライフル貸出', value: true }));
    expect(place.paymentAccepted).toBe('Cash');
    expect(place.amenityFeature).toContainEqual(expect.objectContaining({ name: '車椅子のまま射撃可能', value: true }));
    expect(place.containedInPlace).toMatchObject({
      '@type': 'Park',
      sameAs: [expect.stringContaining('wikipedia.org')],
    });
  });

  it('marks Monday holidays, the shifted closures and the year end in the opening hours', () => {
    const hours = shootingRangePlaceSchema('2026-12-01').openingHoursSpecification;
    expect(hours).toContainEqual(
      expect.objectContaining({ opens: '00:00', closes: '00:00', validFrom: '2026-12-29', validThrough: '2027-01-03' }),
    );
    expect(hours).toContainEqual(expect.objectContaining({ opens: '08:30', validFrom: '2027-01-11' }));
    expect(hours).toContainEqual(expect.objectContaining({ opens: '00:00', validFrom: '2027-01-12' }));
  });

  it('adds the rental to the hourly fee for the beam rifle totals', () => {
    expect(beamRifleTotals).toEqual([
      { category: '大人', resident: 300 + beamRifleRental.general, nonResident: 600 + beamRifleRental.general },
      { category: '高校生', resident: 200 + beamRifleRental.student, nonResident: 400 + beamRifleRental.student },
      { category: '小中学生', resident: 0 + beamRifleRental.student, nonResident: 400 + beamRifleRental.student },
    ]);
  });

  it('links each page to the website and the range', () => {
    const page = shootingRangeWebPageSchema({ path: '/shooting-range/guide', name: 'guide', description: 'd' });
    expect(page).toMatchObject({
      '@id': `${siteConfig.baseUrl}/shooting-range/guide#webpage`,
      url: `${siteConfig.baseUrl}/shooting-range/guide`,
      isPartOf: { '@id': `${siteConfig.baseUrl}/#website` },
      about: { '@id': shootingRangePlaceId },
    });
  });
});
