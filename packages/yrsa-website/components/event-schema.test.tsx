import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { shootingRange, shootingRangePlaceId } from '@/lib/shooting-range';

import { EventSchema } from './event-schema';

function renderLocation(location: { name: string; address?: string }) {
  const { container } = render(<EventSchema name="fixture" startDate="2026-12-12" location={location} />);
  const script = container.querySelector('script[type="application/ld+json"]');
  return (JSON.parse(script?.textContent ?? '{}') as { location: Record<string, unknown> }).location;
}

describe('EventSchema location', () => {
  it('points events at the range to the same place node as the range pages', () => {
    expect(renderLocation({ name: shootingRange.name, address: '神奈川県横須賀市' })).toMatchObject({
      '@id': shootingRangePlaceId,
      name: shootingRange.name,
      address: { postalCode: shootingRange.address.postalCode, streetAddress: shootingRange.address.street },
    });
  });

  it('describes other venues by name and address', () => {
    expect(renderLocation({ name: '長瀞総合射撃場', address: '埼玉県長瀞町' })).toEqual({
      '@type': 'Place',
      name: '長瀞総合射撃場',
      address: { '@type': 'PostalAddress', streetAddress: '埼玉県長瀞町', addressCountry: 'JP' },
    });
  });
});
