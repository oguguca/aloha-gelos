import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('index.html', () => {
  const html = readFileSync('index.html', 'utf8');

  it('og:image é URL absoluta (WhatsApp/Facebook não aceitam caminho relativo)', () => {
    const m = html.match(/<meta property="og:image" content="([^"]+)"/);
    expect(m?.[1]).toMatch(/^https:\/\/[^/]+\/og\.png$/);
  });
});
