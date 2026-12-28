import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { BookOpen, BookText, FileText, Headphones, Video, ScrollText, HelpCircle, ExternalLink, Download, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import { surahs } from '@/data/surahs';
import { allowedLink, catalog, getSection, islamHouseLanguages, translations, verses, verse, translationAudio, hadithLanguages, hadithCategories, hadiths, hadithDetail, filterText, type Language, type CatalogItem, type Translation, type Verse, type HadithCategory, type HadithCard, type HadithDetail, type Section, type CatalogSection } from '@/lib/islamicLibrary';

const cards:{ id:Section; ar:string; en:string; icon:typeof BookOpen; provider:string }[] = [
  {id:'quran',ar:'ترجمات القرآن والتفسير',en:'Quran meanings & tafsir',icon:BookOpen,provider:'QuranEnc.com'},
  {id:'hadith',ar:'الأحاديث وشروحها',en:'Hadith & explanations',icon:BookText,provider:'HadeethEnc.com'},
  {id:'books',ar:'الكتب',en:'Books',icon:BookOpen,provider:'IslamHouse.com'},
  {id:'articles',ar:'المقالات',en:'Articles',icon:FileText,provider:'IslamHouse.com'},
  {id:'fatwa',ar:'الفتاوى',en:'Fatwas',icon:HelpCircle,provider:'IslamHouse.com'},
  {id:'audios',ar:'الصوتيات',en:'Audio',icon:Headphones,provider:'IslamHouse.com'},
  {id:'videos',ar:'المرئيات',en:'Videos',icon:Video,provider:'IslamHouse.com'},
  {id:'khotab',ar:'الخطب',en:'Sermons',icon:ScrollText,provider:'IslamHouse.com'},
  {id:'poster',ar:'المطويات والملصقات',en:'Posters',icon:FileText,provider:'IslamHouse.com'},
  {id:'apps',ar:'التطبيقات',en:'Applications',icon:BookOpen,provider:'IslamHouse.com'},
];
const fallbackLanguages=[{code:'ar',native:'العربية'},{code:'en',native:'English'}];
const box='rounded-xl border border-border bg-card p-4 shadow-sm';
const input='w-full rounded-lg border border-border bg-background min-h-12 px-3 py-3 text-base text-foreground';
function useSource<T>(loader:(signal:AbortSignal)=>Promise<T>,key:string) {
  const [state,setState]=useState<{key:string;data?:T;error?:boolean}>({key:''});
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    setState({key});
    loader(controller.signal).then(data=>{if(!controller.signal.aborted)setState({key,data})}).catch(()=>{if(!controller.signal.aborted)setState({key,error:true})});
    return ()=>controller.abort();
  },[key,retry]); // loader captures the values encoded in key
  return {data:state.key===key?state.data:undefined,error:state.key===key&&state.error,loading:state.key!==key||(!state.data&&!state.error),retry:()=>setRetry(v=>v+1)};
}
function External({url,children}:{url:string|undefined;children:React.ReactNode}) {
  return url ? <a className="inline-flex gap-1 items-center text-primary font-medium underline underline-offset-4 break-all" href={url} target="_blank" rel="noopener noreferrer">{children}<ExternalLink size={13}/></a> : null;
}
function State({loading,error,retry,ar}:{loading?:boolean;error?:boolean;retry:()=>void;ar:boolean}) {
  return loading ? <p role="status" className="p-5 text-center text-muted-foreground">{ar?'جارٍ التحميل من المصدر الرسمي…':'Loading from official source…'}</p> : error ? <div role="alert" className={box}><p>{ar?'تعذر الاتصال بالمصدر الآن، حاول مجددًا.':'Source unavailable. Please try again.'}</p><button className="mt-3 text-primary underline" onClick={retry}>{ar?'إعادة المحاولة':'Retry'}</button></div> : null;
}
function Languages({value,set,items,ar}:{value:string;set:(v:string)=>void;items:Language[];ar:boolean}) {
  return <label className="block text-base font-medium">{ar?'لغة المحتوى':'Content language'}<select value={value} onChange={e=>set(e.target.value)} className={input}>{items.map(x=><option key={x.code} value={x.code}>{x.native} ({x.code})</option>)}</select></label>;
}
function Filter({value,set,ar}:{value:string;set:(v:string)=>void;ar:boolean}) {
  return <label className="block text-sm"><span className="flex items-center gap-1"><Search size={16}/>{ar?'بحث في النتائج المعروضة':'Search displayed results'}</span><input value={value} onChange={e=>set(e.target.value)} className={input}/></label>;
}
function Pager({page,pages,total,set,ar}:{page:number;pages:number;total:number;set:(p:number)=>void;ar:boolean}) {
  return pages>0?<div className="flex items-center justify-between gap-2 text-sm">
    <button aria-label={ar?'السابق':'Previous'} disabled={page<=1} className="rounded-lg border p-2 disabled:opacity-40" onClick={()=>set(page-1)}><ChevronRight size={17}/></button>
    <span>{page} / {pages} · {total} {ar?'مادة':'items'}</span>
    <button aria-label={ar?'التالي':'Next'} disabled={page>=pages} className="rounded-lg border p-2 disabled:opacity-40" onClick={()=>set(page+1)}><ChevronLeft size={17}/></button>
  </div>:null;
}
const empty=(ar:boolean)=> <p className="text-center text-muted-foreground py-6">{ar?'لا توجد نتائج متاحة لهذا الاختيار.':'No results available for this selection.'}</p>;
function Catalog({kind,ar}:{kind:CatalogSection;ar:boolean}) {
  const ui=ar?'ar':'en';
  const [language,setLanguage]=useState(ui), [page,setPage]=useState(1),[query,setQuery]=useState('');
  const langs=useSource(islamHouseLanguages,'languages');
  const result=useSource(s=>catalog(kind,language,language,page,s),[kind,language,page].join(':'));
  const items=filterText(result.data?.items||[],query,v=>[v.title||'',v.description||'',...(v.prepared_by||[]).map(x=>x.title||'')]);
  return <div className="space-y-3">
    <Languages value={language} set={v=>{setLanguage(v);setPage(1);setQuery('')}} items={langs.data||fallbackLanguages} ar={ar}/>
    <State {...langs} ar={ar}/><Filter value={query} set={setQuery} ar={ar}/>
    <State {...result} ar={ar}/>
    {result.data&&<><Pager {...result.data} page={page} set={v=>{setPage(v);setQuery('')}} ar={ar}/>
      {!items.length&&empty(ar)}
      {items.map(item=><CatalogCard key={item.id} item={item} ar={ar}/>)}
      <Pager {...result.data} page={page} set={v=>{setPage(v);setQuery('')}} ar={ar}/></>}
  </div>;
}
function CatalogCard({item,ar}:{item:CatalogItem;ar:boolean}){
  return <article className={box+' space-y-2'}>
    <h3 className="font-bold" dir="auto">{item.title}</h3>
    {item.description&&<p className="text-sm whitespace-pre-wrap" dir="auto">{item.description}</p>}
    <p className="text-base text-muted-foreground" dir="auto">IslamHouse.com · {item.translated_language} {item.update_date?('· '+new Date(item.update_date*1000).toISOString().slice(0,10)):''}</p>
    {item.prepared_by?.filter(p=>p.title).map((p,i)=><p key={i} className="text-sm" dir="auto">{p.kind}: {p.title}</p>)}
    <div className="space-y-2">
      {item.attachments?.map((a,i)=>{const url=allowedLink(a.url,'ih'); return url?<div key={i} className="rounded-lg bg-muted/50 p-2 space-y-1">
        <External url={url}><Download size={14}/>{a.description||a.extension_type|| (ar?'فتح الملف الأصلي':'Open original file')} {a.size?' · '+a.size:''}</External>
        {a.extension_type?.toUpperCase()==='MP3'&&<audio controls preload="none" src={url} className="w-full"/>}
        {a.extension_type?.toUpperCase()==='MP4'&&<video controls preload="none" src={url} className="w-full max-h-72 rounded-md"/>}
      </div>:null})}
    </div>
    <External url={allowedLink(item.api_url,'ih')}>{ar?'سجل المادة الأصلي بالمصدر':'Original source record'}</External>
  </article>;
}
function TranslationAudio({url,ar}:{url:string;ar:boolean}) {
  const [failed,setFailed]=useState(false);
  const [opened,setOpened]=useState(false);
  return <div className="rounded-md bg-muted/50 p-2 space-y-2">
    <p className="text-base font-medium">{ar?'صوت ترجمة المعاني (ليس تلاوة القرآن بالعربية)':'Spoken translation of the meanings (not Arabic Quran recitation)'}</p>
    {!opened?<button className="text-primary text-sm underline" onClick={()=>setOpened(true)}>{ar?'فتح مشغل الترجمة':'Open translation audio player'}</button>:!failed?<audio aria-label={ar?'صوت ترجمة المعاني':'Spoken translation'} controls preload="none" src={url} className="w-full" onError={()=>setFailed(true)}/>:<p role="status" className="text-sm">{ar?'الصوت غير متاح لهذه الآية الآن.':'Audio unavailable for this verse right now.'}</p>}
  </div>;
}
function Quran({ar}:{ar:boolean}) {
  const [language,setLanguage]=useState('en'),[selection,setSelection]=useState(''),[surah,setSurah]=useState(1),[aya,setAya]=useState(0),[query,setQuery]=useState('');
  const locale=ar?'ar':'en';
  const list=useSource(s=>translations(s,undefined,locale),'translations:'+locale);
  const editions=useSource(s=>translations(s,language,locale),'editions:'+locale+':'+language);
  const versions=(editions.data||[]).filter(t=>t.language_iso_code===language);
  const chosen=versions.find(t=>t.key===selection)||versions[0];
  const languages=Array.from(new Set(list.data?.map(t=>t.language_iso_code)||['en'])).sort().map(code=>({code,native:new Intl.DisplayNames([ar?'ar':'en'],{type:'language',fallback:'code'}).of(code)||code}));
  const content=useSource(s=>chosen?(aya?verse(chosen.key,surah,aya,s).then(v=>[v]):verses(chosen.key,surah,s)):Promise.resolve([]),`${chosen?.key||''}:${surah}:${aya}`);
  const filtered=filterText(content.data||[],query,v=>[v.arabic_text,v.translation,v.aya]);
  return <div className="space-y-3">
    <p className="text-base text-muted-foreground">{ar?'ترجمات المعاني من QuranEnc، بالنص الأصلي وهوامش المترجم دون تعديل. ليست بديلًا عن المصحف.':'Official QuranEnc translations of the meanings and original footnotes, not a substitute for the Mushaf.'}</p>
    <Link className="inline-flex text-primary underline gap-2 items-center" to="/mushaf-tafsir"><ScrollText size={18}/>{ar?'افتح المصحف والتفسير الموجود بالمنصة':'Open the existing Mushaf and tafsir'}</Link>
    <State {...list} ar={ar}/>
    {list.data&&<>
      <Languages ar={ar} value={language} items={languages} set={v=>{setLanguage(v);setSelection('');setQuery('')}}/>
      <State {...editions} ar={ar}/>
      <label className="block text-sm">{ar?'الإصدار والترجمة':'Translation edition'}<select className={input} value={chosen?.key||''} onChange={e=>{setSelection(e.target.value);setQuery('')}}>{versions.map(t=><option key={t.key} value={t.key}>{t.title}</option>)}</select></label>
      {chosen&&<section className={box+' space-y-2'}><h3 dir="auto" className="font-semibold">{chosen.title}</h3><p dir="auto" className="text-sm whitespace-pre-wrap">{chosen.description}</p><p className="text-base text-muted-foreground">QuranEnc.com · {ar?'الإصدار':'Version'} {chosen.version} · {chosen.last_update?new Date(chosen.last_update*1000).toISOString().slice(0,10):''}</p><div className="flex flex-wrap gap-3"><External url={allowedLink(chosen.pdf_url,'qe')}>PDF</External><External url={allowedLink(chosen.epub_url,'qe')}>EPUB</External><External url={allowedLink(chosen.database_url,'qe')}>{ar?'قاعدة بيانات أصلية (ZIP)':'Original database (ZIP)'}</External><External url="https://quranenc.com/">{ar?'المصدر':'Source'}</External></div></section>}
      <label className="block text-sm">{ar?'السورة':'Surah'}<select className={input} value={surah} onChange={e=>{setSurah(+e.target.value);setAya(0);setQuery('')}}>{surahs.map(s=><option key={s.id} value={s.id}>{s.id}. {ar?s.name:s.nameEn}</option>)}</select></label>
      <label className="block text-sm">{ar?'عرض الآيات':'Display verses'}<select className={input} value={aya} onChange={e=>{setAya(+e.target.value);setQuery('')}}><option value={0}>{ar?'السورة كاملة':'Entire surah'}</option>{Array.from({length:surahs[surah-1].versesCount},(_,i)=>i+1).map(n=><option key={n} value={n}>{n}</option>)}</select></label>
      <Filter ar={ar} value={query} set={setQuery}/><State {...content} ar={ar}/>
      {!filtered.length&&content.data&&empty(ar)}
      {filtered.map(v=>{const audio=translationAudio(chosen,Number(v.sura),Number(v.aya));return <article key={v.aya} className={box+' space-y-2'}><p className="text-base text-muted-foreground">{v.sura}:{v.aya}</p><p dir="rtl" className="font-quran text-xl leading-loose">{v.arabic_text}</p><p dir={chosen?.direction==='rtl'?'rtl':'ltr'} className="whitespace-pre-wrap">{v.translation}</p>{audio&&<TranslationAudio key={audio} url={audio} ar={ar}/>}<p className="text-base text-muted-foreground">{ar?'ملاحظة علمية؟ أبلغ المصدر بنفسك:':'Scholarly correction? Contact the source yourself:'} <a className="text-primary underline" href={`mailto:info@quranenc.com?subject=${encodeURIComponent('QuranEnc '+chosen?.key+' v'+chosen?.version+' '+v.sura+':'+v.aya)}`}>info@quranenc.com</a></p>{v.footnotes&&<details className="text-sm"><summary>{ar?'الهوامش الأصلية':'Original footnotes'}</summary><p className="whitespace-pre-wrap" dir="auto">{v.footnotes}</p></details>}</article>})}
    </>}
  </div>;
}
function Hadith({ar}:{ar:boolean}){
  const [language,setLanguage]=useState(ar?'ar':'en'),[category,setCategory]=useState('1'),[page,setPage]=useState(1),[query,setQuery]=useState(''),[selected,setSelected]=useState('');
  const langs=useSource(hadithLanguages,'hadith-langs');
  const cats=useSource(s=>hadithCategories(language,s),language);
  const active=cats.data?.some(x=>x.id===category)?category:(cats.data?.[0]?.id||'');
  const list=useSource(s=>active?hadiths(language,active,page,s):Promise.resolve({items:[],pages:0,total:0}),[language,active,page].join(':'));
  const detail=useSource<HadithDetail|null>(s=>selected?hadithDetail(language,selected,s):Promise.resolve(null),language+':'+selected);
  const filtered=filterText(list.data?.items||[],query,x=>[x.title]);
  return <div className="space-y-3">
    <Languages items={langs.data||fallbackLanguages} ar={ar} value={language} set={v=>{setLanguage(v);setPage(1);setSelected('');setQuery('')}}/><State {...langs} ar={ar}/><State {...cats} ar={ar}/>
    {cats.data&&<label className="block text-sm">{ar?'التصنيف':'Category'}<select className={input} value={active} onChange={e=>{setCategory(e.target.value);setPage(1);setSelected('');setQuery('')}}>{cats.data.map(c=><option key={c.id} value={c.id}>{c.parent_id?'↳ ':''}{c.title}</option>)}</select></label>}
    {selected&&<section id="hadith-detail" className={box+' space-y-3'}><button className="text-primary underline" onClick={()=>setSelected('')}>{ar?'إغلاق التفاصيل':'Close details'}</button><State {...detail} loading={detail.loading&&!detail.data} ar={ar}/>
      {detail.data&&<><h3 className="font-bold" dir="auto">{detail.data.title}</h3>{detail.data.hadeeth_ar&&language!=='ar'&&<p dir="rtl" className="font-quran leading-loose whitespace-pre-wrap">{detail.data.hadeeth_ar}</p>}<p dir="auto" className="whitespace-pre-wrap leading-relaxed">{detail.data.hadeeth}</p><p className="text-base text-muted-foreground" dir="auto">{detail.data.grade} · {detail.data.attribution}</p>
        {detail.data.explanation&&<div><h4 className="font-semibold">{ar?'الشرح من المصدر':'Source explanation'}</h4><p dir="auto" className="whitespace-pre-wrap">{detail.data.explanation}</p></div>}
        {Array.isArray(detail.data.hints)&&<ul className="list-disc ps-5">{detail.data.hints.map((h,i)=><li key={i} dir="auto">{h}</li>)}</ul>}
        <External url={allowedLink(`https://hadeethenc.com/api/v1/hadeeths/one?language=${encodeURIComponent(language)}&id=${encodeURIComponent(selected)}`,'he')}>HadeethEnc.com</External></>}
    </section>}
    <Filter ar={ar} value={query} set={setQuery}/><State {...list} ar={ar}/>
    {list.data&&<><Pager {...list.data} page={page} set={v=>{setPage(v);setSelected('');setQuery('')}} ar={ar}/>{!filtered.length&&empty(ar)}{filtered.map(h=><button key={h.id} className={box+' w-full text-start block'} onClick={()=>{setSelected(h.id);document.getElementById('hadith-detail')?.scrollIntoView({behavior:'smooth'})}}><span dir="auto" className="block font-semibold">{h.title}</span><span className="text-sm text-primary">{ar?'اقرأ الحديث والشرح':'Read hadith and explanation'} · HadeethEnc.com</span></button>)}<Pager {...list.data} page={page} set={v=>{setPage(v);setSelected('');setQuery('')}} ar={ar}/></>}
  </div>;
}
export default function IslamicLibraryPage() {
  const {lang}=useLanguage(); const ar=lang==='ar';
  const [params,setParams]=useSearchParams(); const section=getSection(params.get('section'));
  const card=cards.find(c=>c.id===section)!;
  return <main dir={ar?'rtl':'ltr'} className="px-4 pt-6 pb-28 max-w-3xl mx-auto space-y-5">
    <PageHeader title={ar?'المكتبة الإسلامية المجانية':'Free Islamic library'}/>
    <section className="rounded-2xl bg-secondary text-foreground border border-border p-5 space-y-2"><span className="inline-block text-sm bg-primary text-primary-foreground px-3 py-1 rounded-full font-bold">{ar?'مجاني دائمًا':'Always free'}</span><h2 className="font-bold text-xl">{ar?'مصادر إسلامية موثوقة بلغات العالم':'Trusted Islamic resources in many languages'}</h2><p className="text-sm">{ar?'هذه المواد من دار الإسلام وموسوعتي القرآن والحديث، مجانية لجميع المستخدمين دون اشتراك. المحتوى الأصلي وحقوقه لأصحابه.':'These original materials from IslamHouse, QuranEnc and HadeethEnc are free for all users, without subscription. Rights remain with their sources.'}</p></section>
    <nav aria-label={ar?'أقسام المكتبة':'Library sections'} className="grid grid-cols-2 sm:grid-cols-3 gap-2">{cards.map(c=><button key={c.id} aria-pressed={c.id===section} onClick={()=>setParams({section:c.id})} className={`min-h-16 p-3 rounded-xl border text-start flex flex-col gap-1 ${c.id===section?'border-primary bg-primary/10':'border-border bg-card'}`}><c.icon className="text-primary" size={22}/><strong className="text-base">{ar?c.ar:c.en}</strong><small className="text-muted-foreground break-all">{c.provider}</small></button>)}</nav>
    <h2 className="text-lg font-bold">{ar?card.ar:card.en}</h2>
    {section==='quran'?<Quran key={ar?'ar':'en'} ar={ar}/>:section==='hadith'?<Hadith key={ar?'ar':'en'} ar={ar}/>:<Catalog key={section+lang} kind={section} ar={ar}/>}
    <footer className="text-base text-muted-foreground border-t border-border pt-4 space-y-2">
      <p>{ar?'المصدر والتصحيحات: يُرجى الرجوع إلى الجهة الناشرة عند وجود ملاحظة علمية. الملفات الأصلية تفتح من المصدر وقد يتطلب تشغيلها اتصالًا بالإنترنت.':'Sources and corrections: report scholarly issues to the original publisher. Source files open directly and may require internet access.'}</p>
      <div className="flex flex-wrap gap-3"><External url="https://islamhouse.com/">IslamHouse.com</External><External url="https://quranenc.com/">QuranEnc.com</External><External url="https://hadeethenc.com/">HadeethEnc.com</External></div>
    </footer>
  </main>;
}
