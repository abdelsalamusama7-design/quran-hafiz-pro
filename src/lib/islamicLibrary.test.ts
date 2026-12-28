import {afterEach,describe,it,expect,vi} from 'vitest';
import {allowedLink,getSection,catalog,verses,filterText,hadithDetail,translations} from './islamicLibrary';
afterEach(()=>vi.unstubAllGlobals());
describe('official library API',()=>{
 it('rejects unsafe and spoofed links and allows source files',()=>{
  expect(allowedLink('https://d1.islamhouse.com/data/file.pdf','ih')).toBeTruthy();
  for(const url of ['javascript:alert(1)','http://islamhouse.com/test','https://islamhouse.com.bad.test','https://fakeislamhouse.com','https://x@islamhouse.com','https://islamhouse.com:99']) expect(allowedLink(url,'ih')).toBeUndefined();
 });
 it('preserves official content unchanged and exposes pagination',async()=>{
  const item={id:1,title:'نص أصلي\n دون تغيير',type:'books'};
  const fetch=vi.fn().mockResolvedValue({ok:true,json:async()=>({data:[item],links:{pages_number:7,total_items:80}})});
  vi.stubGlobal('fetch',fetch);
  expect(await catalog('books','ar','ar',2)).toEqual({items:[item],pages:7,total:80});
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/books/ar/ar/2/12/json'),expect.objectContaining({credentials:'omit'}));
 });
 it('handles explicit source empty and unexpected source failures separately',async()=>{
  const fetch=vi.fn().mockResolvedValueOnce({ok:true,json:async()=>({error:'Error: There is no Data'})}).mockResolvedValueOnce({ok:true,json:async()=>({error:'unknown'})});
  vi.stubGlobal('fetch',fetch);
  expect(await catalog('fatwa','en','en',1)).toEqual({items:[],pages:0,total:0});
  await expect(catalog('fatwa','en','en',1)).rejects.toThrow('invalid_source_data');
 });
 it('rejects mismatched surah results, never edits verse text or footnotes',async()=>{
  const verse={sura:'1',aya:'1',arabic_text:' نصّ ',translation:'  text  ',footnotes:'[1] original'};
  const fetch=vi.fn().mockResolvedValue({ok:true,json:async()=>({result:[verse]})});
  vi.stubGlobal('fetch',fetch);
  expect(await verses('english_saheeh',1)).toEqual([verse]); await expect(verses('english_saheeh',2)).rejects.toThrow('invalid_source_data');
 });
 it('returns exact hadith metadata through official URL',async()=>{
  const data={id:'4560',title:'Title',hadeeth:'Original',grade:'Authentic',attribution:'Source',explanation:'Text'};
  const fetch=vi.fn().mockResolvedValue({ok:true,json:async()=>data});
  vi.stubGlobal('fetch',fetch);
  expect(await hadithDetail('ar','4560')).toEqual(data); expect(fetch).toHaveBeenCalledWith(expect.stringContaining('language=ar&id=4560'),expect.anything());
 });
 it('retains exact translation version metadata and source text',async()=>{
  const item={key:'edition',version:'1.0.2',title:'Exact'};
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({translations:[item]})}));
  expect(await translations()).toEqual([item]);
 });
 it('keeps section and local filtering bounded',()=>{
  expect(getSection('fatwa')).toBe('fatwa'); expect(getSection('../../')).toBe('quran');
  expect(filterText(['Alpha','Beta'],'al',x=>[x])).toEqual(['Alpha']);
 });
});
