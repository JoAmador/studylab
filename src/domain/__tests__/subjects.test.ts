import { describe, expect, it } from 'vitest';
import { archiveSubject, groupSubjectsByName } from '../subjects';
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


describe('agrupamento de matérias com nomes repetidos', () => {
  it('exibe um único grupo e preserva todos os IDs legados', () => {
    const duplicate: Subject = { ...sample, id: 's2', name: '  nutrição clínica  ' };
    const groups = groupSubjectsByName([sample, duplicate]);
    expect(groups).toHaveLength(1);
    expect(groups[0].ids).toEqual(['s1', 's2']);
    expect(groups[0].subject.id).toBe('s1');
  });

  it('prefere o registro ativo quando há um duplicado arquivado', () => {
    const archived = { ...sample, id: 's1-archived', archivedAt: '2026-12-31T12:00:00.000Z' };
    const active = { ...sample, id: 's2' };
    const groups = groupSubjectsByName([archived, active]);
    expect(groups).toHaveLength(1);
    expect(groups[0].subject.archivedAt).toBeUndefined();
    expect(groups[0].ids).toEqual(['s1-archived', 's2']);
  });

  it('ignora registros sem nome', () => {
    expect(groupSubjectsByName([{ ...sample, name: '  ' }])).toEqual([]);
  });
});
