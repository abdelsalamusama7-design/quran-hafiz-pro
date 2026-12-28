import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import QuranReferenceLookup, { loadQuranReference, referenceUrl } from './QuranReferenceLookup';
const editions = [{ key:'synthetic_edition', title:'Synthetic test edition', language_iso_code:'en', direction:'ltr', version:'1.2' }];
const fixture = {sura:'1',aya:'1',arabic_text:'نص اصطناعي (اختبار فقط)',translation:'Synthetic translation  [1]',footnotes:'Original synthetic note\nSecond line'};
const response = (payload:unknown) => ({ ok:true, json:async()=>payload });
beforeEach(()=>vi.stubGlobal('fetch', vi.fn()));
afterEach(()=> { cleanup(); vi.unstubAllGlobals(); });
describe('QuranEnc reference lookup', ()=>{
  it('restricts request path to a valid reference',()=>{
    expect(referenceUrl('english_saheeh',1,7)).toBe('https://quranenc.com/api/v1/translation/aya/english_saheeh/1/7');
    expect(()=>referenceUrl('../secret',1,1)).toThrow();
    expect(()=>referenceUrl('english_saheeh',1,8)).toThrow();
  });
  it('fails closed if the returned verse does not match the requested reference',async()=>{
    vi.mocked(fetch).mockResolvedValueOnce(response({result:{...fixture,aya:'2'}}) as Response);
    await expect(loadQuranReference('synthetic_edition',1,1)).rejects.toThrow('invalid_source_data');
  });
  it('renders unchanged source text, footnotes, edition and link only after an explicit click',async()=>{
    vi.mocked(fetch).mockResolvedValueOnce(response({translations:editions}) as Response).mockResolvedValueOnce(response({result:fixture}) as Response);
    render(<MemoryRouter><QuranReferenceLookup lang="en"/></MemoryRouter>);
    const button=await screen.findByRole('button',{name:'Read source reference'});
    expect(fetch).toHaveBeenCalledTimes(1);
    fireEvent.click(button);
    await screen.findByText(fixture.arabic_text);
    expect(screen.getByText('Synthetic translation [1]').textContent).toBe(fixture.translation);
    expect(screen.getByText('Original synthetic note Second line').textContent).toBe(fixture.footnotes);
    expect(screen.getByRole('link',{name:/Original source/})).toHaveAttribute('href','https://quranenc.com/api/v1/translation/aya/synthetic_edition/1/1');
    fireEvent.change(screen.getByLabelText('Ayah'),{target:{value:'2'}});
    expect(screen.queryByText(fixture.arabic_text)).not.toBeInTheDocument();
  });
  it('ignores an older response when the user changes the selected ayah', async()=>{
    let resolveOld!: (value: Response)=>void;
    const older = new Promise<Response>(resolve=>{resolveOld=resolve;});
    vi.mocked(fetch).mockResolvedValueOnce(response({translations:editions}) as Response).mockReturnValueOnce(older);
    render(<MemoryRouter><QuranReferenceLookup lang="en"/></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button',{name:'Read source reference'}));
    fireEvent.change(screen.getByLabelText('Ayah'),{target:{value:'2'}});
    await act(async()=>{ resolveOld(response({result:fixture}) as Response); });
    expect(screen.queryByText(fixture.arabic_text)).not.toBeInTheDocument();
    expect(screen.getByRole('button',{name:'Read source reference'})).toBeEnabled();
  });
  it('shows source failure instead of fabricated text',async()=>{
    vi.mocked(fetch).mockResolvedValueOnce(response({translations:editions}) as Response).mockResolvedValueOnce({ok:false} as Response);
    render(<MemoryRouter><QuranReferenceLookup lang="en"/></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button',{name:'Read source reference'}));
    await waitFor(()=>expect(screen.getByRole('alert')).toHaveTextContent('will not substitute generated text'));
  });
});
