import { render, screen, cleanup, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import IslamicLibraryPage from './IslamicLibraryPage';
vi.mock('@/contexts/LanguageContext',()=>({useLanguage:()=>({lang:'ar',dir:'rtl'})}));
afterEach(()=>{ cleanup(); vi.unstubAllGlobals(); });
describe('Public Islamic library screen',()=>{
 it('shows a free badge and exact selected section, source record, attachment, pagination and retry',async()=>{
 const fetch=vi.fn(async (url:string)=>{
   if(url.includes('get-language-details'))return {ok:true,json:async()=>({ar:{native:'العربية'},en:{native:'English'}})};
   if(url.includes('/books/')&&url.includes('/1/12/'))return {ok:true,json:async()=>({data:[{id:123,title:'المادة الأصلية',description:'وصف رسمي',type:'books',translated_language:'ar',prepared_by:[{title:'مؤلف',kind:'author'}],attachments:[{url:'https://d1.islamhouse.com/file.pdf',extension_type:'PDF'}],api_url:'https://api3.islamhouse.com/source'}],links:{pages_number:2,total_items:13}})};
   return {ok:false};
 });
 vi.stubGlobal('fetch',fetch);
 render(<MemoryRouter initialEntries={['/islamic-library?section=books']}><IslamicLibraryPage/></MemoryRouter>);
 expect(screen.getByText('مجاني دائمًا')).toBeInTheDocument();
 expect(await screen.findByText('المادة الأصلية')).toBeInTheDocument();
 expect(screen.getByRole('link',{name:/PDF/})).toHaveAttribute('href','https://d1.islamhouse.com/file.pdf');
 expect(screen.getAllByText(/1 \/ 2/).length).toBe(2);
 fireEvent.click(screen.getAllByRole('button',{name:'التالي'})[0]);
 expect(await screen.findByRole('alert')).toBeInTheDocument();
 expect(screen.getByText('إعادة المحاولة')).toBeInTheDocument();
 });
 it('keeps hadith original metadata and explanation in the public view',async()=>{
 const fetch=vi.fn(async (url:string)=>{
  if(url.endsWith('/languages'))return {ok:true,json:async()=>[{code:'ar',native:'العربية'}]};
  if(url.includes('categories/list'))return {ok:true,json:async()=>[{id:'1',title:'التصنيف',parent_id:null}]};
  if(url.includes('hadeeths/list'))return {ok:true,json:async()=>({data:[{id:'4560',title:'عنوان المصدر'}],meta:{last_page:1,total_items:1}})};
  return {ok:true,json:async()=>({id:'4560',title:'عنوان المصدر',hadeeth:'نص الحديث الأصلي',grade:'صحيح',attribution:'متفق عليه',explanation:'نص الشرح الرسمي'})};
 });
 vi.stubGlobal('fetch',fetch);
 render(<MemoryRouter initialEntries={['/islamic-library?section=hadith']}><IslamicLibraryPage/></MemoryRouter>);
 fireEvent.click(await screen.findByRole('button',{name:/عنوان المصدر/}));
 expect(await screen.findByText('نص الحديث الأصلي')).toBeInTheDocument(); expect(screen.getByText('نص الشرح الرسمي')).toBeInTheDocument();
 });
});
describe('Public Quran translation extras',()=>{
 it('offers localized downloads and opt-in translation audio with clear failure; feedback is manual',async()=>{
 const edition={key:'english_rwwad',language_iso_code:'en',title:'ترجمة رسمية',description:'وصف المصدر',direction:'ltr',version:'1.0.22',audio_path:'https://d.quranenc.com/data/audio/english_rwwad/',database_url:'https://quranenc.com/downloads/sqlite/english_rwwad.zip',pdf_url:'https://quranenc.com/downloads/pdf/english_rwwad.pdf',epub_url:'https://quranenc.com/downloads/epub/english_rwwad.epub'};
 const ayah={sura:'1',aya:'1',arabic_text:'نص المصدر',translation:'Original translation',footnotes:'Original footnote'};
 const fetch=vi.fn(async (url:string)=>{
   if(url.includes('/translations/list')) return {ok:true,json:async()=>({translations:[edition]})};
   if(url.includes('/translation/aya/')) return {ok:true,json:async()=>({result:ayah})};
   return {ok:true,json:async()=>({result:[ayah]})};
 });
 vi.stubGlobal('fetch',fetch);
 const {container}=render(<MemoryRouter initialEntries={['/islamic-library?section=quran']}><IslamicLibraryPage/></MemoryRouter>);
 expect(await screen.findByText('Original translation')).toBeInTheDocument();
 expect(screen.getByRole('link',{name:/قاعدة بيانات أصلية/})).toHaveAttribute('href',edition.database_url);
 expect(container.querySelector('audio')).toBeNull();
 expect(screen.getByText(/ليس تلاوة القرآن بالعربية/)).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'فتح مشغل الترجمة'}));
 const player=container.querySelector('audio')!;
 expect(player).toHaveAttribute('src','https://d.quranenc.com/data/audio/english_rwwad/001001.mp3');
 expect(player).not.toHaveAttribute('autoplay');
 fireEvent.error(player);
 expect(screen.getByText('الصوت غير متاح لهذه الآية الآن.')).toBeInTheDocument();
 expect(screen.getByRole('link',{name:'info@quranenc.com'})).toHaveAttribute('href',expect.stringMatching(/^mailto:info@quranenc.com\?subject=/));
 fireEvent.change(screen.getByLabelText('عرض الآيات'),{target:{value:'1'}});
 await waitFor(()=>expect(fetch).toHaveBeenCalledWith('https://quranenc.com/api/v1/translation/aya/english_rwwad/1/1',expect.anything()));
 expect(fetch.mock.calls.every(([url])=>!url.includes('/translations/note'))).toBeTruthy();
 });
});
