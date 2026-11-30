import { describe, expect, it } from 'vitest';
import { diagnose, getAdvisory, adviceText, languages, copy, crops } from './crop-advice';
describe('Offline crop advisory rules', () => {
  for (const { id } of languages) {
    for (const crop of crops) {
      it(`recognizes ${crop} sample in ${id} with a complete translated advisory`, () => {
        const result = diagnose(copy[id].samples[crop], 'cotton');
        expect(result?.crop).toBe(crop);
        if (!result) throw new Error('Expected a diagnosis');
        expect(result.issue).toBe(({ cotton: 'yellow', paddy: 'blast', chilli: 'curl', tomato: 'spot' })[crop]);
        const advice = getAdvisory(result, id);
        expect(advice.actions).toHaveLength(3);
        expect(advice.reason.length).toBeGreaterThan(30);
        expect(advice.treatment.length).toBeGreaterThan(30);
        expect(adviceText(result, id)).toContain(copy[id].disclaimer);
      });
    }
  }
  it('recognizes cotton nutrient deficiency', () => { expect(diagnose('Cotton nutrient deficiency', 'tomato')).toEqual({ crop: 'cotton', issue: 'yellow' }); });
  it('prioritizes waterlogging over yellowing', () => { expect(diagnose('Cotton yellow leaves and waterlogging', 'cotton')?.issue).toBe('water'); });
  it('recognizes chilli pests', () => { expect(diagnose('Chilli whiteflies and pests', 'cotton')).toEqual({ crop: 'chilli', issue: 'pest' }); });
  it('recognizes tomato early blight', () => { expect(diagnose('Tomato early blight', 'cotton')).toEqual({ crop: 'tomato', issue: 'blight' }); });
  it('uses selected crop when not spoken', () => { expect(diagnose('Leaves turning yellow', 'paddy')?.crop).toBe('paddy'); });
  it('does not fabricate an advisory for unknown symptoms', () => { expect(diagnose('My cotton is not growing', 'cotton')).toBeNull(); });
  it('does not diagnose paddy blast for cotton', () => { expect(diagnose('Cotton blast', 'cotton')).toBeNull(); });
});
