import { describe, expect, it } from 'vitest';
import { archiveSubject } from '../subjects';
import type { Subject } from '../../types';

const sample: Subject = {
  id: 's1', name: 'Nutrição Clínica', color: '#000', pillBg: '#eee',
  pillInk: '#111', weight: 10, weeklyTarget: 10, topics: ['Terapia nutricional'],
};

describe('preservação do histórico ao arquivar matéria', () => {
  it('arquiva sem remover nem alterar dados vinculados', () => {
    const result = archiveSubject([sample], 's1', '2026-12-31T12:00:00.000Z');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe(sample.name);
    expect(result[0].topics).toEqual(sample.topics);
    expect(result[0].archivedAt).toBe('2026-12-31T12:00:00.000Z');
  });
});
