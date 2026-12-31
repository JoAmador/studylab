import { describe, expect, it } from 'vitest';
import { createId } from './createId';

describe('createId', () => {
  it('creates unique UUID-based identifiers with an optional prefix', () => {
    const first = createId('question');
    const second = createId('question');

    expect(first).toMatch(/^question-[0-9a-f-]{36}$/i);
    expect(second).toMatch(/^question-[0-9a-f-]{36}$/i);
    expect(first).not.toBe(second);
  });

  it('creates a UUID without a prefix', () => {
    expect(createId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });
});
