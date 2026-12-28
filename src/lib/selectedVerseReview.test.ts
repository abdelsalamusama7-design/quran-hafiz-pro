import { describe, expect, it } from 'vitest';
import { reviewSelectedVerse } from './selectedVerseReview';
describe('selected verse text review', () => {
  it('compares annotation-insensitively without rewriting the source', () => {
    expect(reviewSelectedVerse('سطر تجريبي هنا', 'سَطْرٌ تَجْرِيبِيٌّ هُنَا')).toEqual({status:'match', differences: [], estimate:100});
    expect(reviewSelectedVerse('word alpha end', 'word bravo end')).toMatchObject({status:'differences', differences:[{kind:'substitution',source:'bravo',heard:'alpha',sourceIndex:1,transcriptIndex:1}]});
  });
  it('reports missing and extra tokens without inventing words', () => {
    expect(reviewSelectedVerse('one three four','one two three four')).toMatchObject({status:'differences',differences:[{kind:'missing_word',source:'two',sourceIndex:1}]});
    expect(reviewSelectedVerse('one two extra three','one two three')).toMatchObject({status:'differences',differences:[{kind:'extra_word',heard:'extra',transcriptIndex:2}]});
  });
  it('abstains when repeated tokens cannot be localized', () => {
    expect(reviewSelectedVerse('one two','one one two')).toEqual({status:'review_required',reason:'ambiguous'});
  });
  it('abstains on low overlap, empty, overly long or decorative-only candidates', () => {
    expect(reviewSelectedVerse('different input','one two')).toMatchObject({status:'review_required'});
    expect(reviewSelectedVerse('','one')).toMatchObject({status:'review_required',reason:'empty'});
    expect(reviewSelectedVerse('one '.repeat(257),'one')).toMatchObject({status:'review_required',reason:'too_long'});
    expect(reviewSelectedVerse('ـ','one')).toMatchObject({status:'review_required',reason:'ambiguous'});
  });
  it('preserves distinct letters and hamza', () => {
    expect(reviewSelectedVerse('word ا end','word أ end')).toMatchObject({status:'differences',differences:[{source:'أ',heard:'ا'}]});
  });
});
