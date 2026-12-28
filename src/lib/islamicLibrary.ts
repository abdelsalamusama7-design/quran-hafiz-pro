export const IH = 'https://api3.islamhouse.com/v3/paV29H2gm56kvLPy';
export const QE = 'https://quranenc.com/api/v1';
export const HE = 'https://hadeethenc.com/api/v1';
export const sections = ['quran','hadith','books','articles','fatwa','audios','videos','khotab','poster','apps'] as const;
export type Section = typeof sections[number];
export type CatalogSection = Exclude<Section,'quran'|'hadith'>;
export const getSection = (str: string | null): Section =>
  sections.includes(str as Section) ? str as Section : 'quran';
export type Language = { code: string; native: string };
export type CatalogItem = { id: number; api_url?:string; title: string; type: string; description?: string; full_description?: string; translated_language?: string; update_date?: number; prepared_by?: {title?:string;kind?:string}[]; attachments?: {url:string;extension_type?:string;description?:string;size?:string}[] };
export type Translation = {key:string; title:string; description:string; language_iso_code:string; direction:string; version:string; last_update?:number; pdf_url?:string; epub_url?:string; database_url?:string; audio_path?:string};
export type Verse = {sura:string; aya:string; arabic_text:string; translation:string; footnotes?:string};
export type HadithCategory = {id:string; title:string; parent_id:string|null};
export type HadithCard = {id:string; title:string};
export type HadithDetail = HadithCard & {hadeeth_ar?:string; hadeeth:string; attribution?:string; grade?:string; explanation?:string; hints?:string[]};
const segment = (s: string) => encodeURIComponent(s);
const pageSize = 12;
export async function json<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {signal, credentials:'omit', cache:'no-store'});
  if (!response.ok) throw Error('source_unavailable');
  return response.json() as Promise<T>;
}
export function allowedLink(raw?: string, source?: 'ih'|'qe'|'he') {
  try { const u = new URL(raw || ''); const h = u.hostname;
    const domains = source === 'ih' ? ['islamhouse.com'] : source === 'qe' ? ['quranenc.com'] : source === 'he' ? ['hadeethenc.com'] : ['islamhouse.com','quranenc.com','hadeethenc.com'];
    if (u.protocol !== 'https:' || u.username || u.password || u.port || !domains.some(d => h===d || h.endsWith('.'+d))) return undefined;
    return u.href;
  } catch { return undefined; }
}
export const islamHouseLanguages = async (signal?:AbortSignal):Promise<Language[]> => {
  const x = await json<Record<string,{native:string}>>(IH+'/languages/get-language-details/json',signal);
  return Object.entries(x).filter(([,v])=> typeof v.native==='string').map(([code,v])=>({code,native:v.native}));
};
export async function catalog(kind: CatalogSection, language: string, ui: string, page:number, signal?:AbortSignal) {
  if (!sections.includes(kind) || !Number.isInteger(page) || page<1) throw Error('invalid_selection');
  const x = await json<{data?: CatalogItem[]; links?:{pages_number:number;total_items:number};error?:string}>(IH+`/main/${kind}/${segment(ui)}/${segment(language)}/${page}/${pageSize}/json`,signal);
  if (x.error==='Error: There is no Data') return {items:[],pages:0,total:0};
  if (!Array.isArray(x.data) || !x.links) throw Error('invalid_source_data');
  return {items:x.data,pages:x.links.pages_number,total:x.links.total_items};
}
export async function translations(signal?:AbortSignal, language?:string, localization?:string) {
  if (language && !/^[a-z]{2,3}(-[a-zA-Z]{2,8})?$/.test(language)) throw Error('invalid_selection');
  const url=QE+'/translations/list'+(language?'/'+segment(language):'')+(localization?'?'+new URLSearchParams({localization}):'');
  const x = await json<{translations:Translation[]}>(url,signal);
  if (!Array.isArray(x.translations)) throw Error('invalid_source_data');
  return x.translations;
}
export async function verses(key:string,surah:number,signal?:AbortSignal) {
  if (!Number.isInteger(surah) || surah<1 || surah>114 || !key) throw Error('invalid_selection');
  const x = await json<{result:Verse[]}>(QE+`/translation/sura/${segment(key)}/${surah}`,signal);
  if (!Array.isArray(x.result) || !x.result.length || x.result.some(v=>Number(v.sura)!==surah)) throw Error('invalid_source_data');
  return x.result;
}
export async function verse(key:string,surah:number,aya:number,signal?:AbortSignal) {
  if (!key || !Number.isInteger(surah) || surah<1 || surah>114 || !Number.isInteger(aya) || aya<1 || aya>286) throw Error('invalid_selection');
  const x=await json<{result:Verse}>(QE+`/translation/aya/${segment(key)}/${surah}/${aya}`,signal);
  if(!x.result || Number(x.result.sura)!==surah || Number(x.result.aya)!==aya) throw Error('invalid_source_data');
  return x.result;
}
/** Only use audio when the selected official edition advertises the exact audio directory. */
export function translationAudio(edition:Translation|undefined,surah:number,aya:number) {
  if(!edition || !/^[a-z0-9_-]+$/i.test(edition.key) || !Number.isInteger(surah) || surah<1 || surah>114 || !Number.isInteger(aya) || aya<1 || aya>286) return undefined;
  const expected=`https://d.quranenc.com/data/audio/${edition.key}/`;
  if(allowedLink(edition.audio_path,'qe')!==expected) return undefined;
  return expected+String(surah).padStart(3,'0')+String(aya).padStart(3,'0')+'.mp3';
}
export const hadithLanguages = (signal?:AbortSignal)=>json<Language[]>(HE+'/languages',signal);
export const hadithCategories = (language:string,signal?:AbortSignal)=>json<HadithCategory[]>(HE+'/categories/list/?'+new URLSearchParams({language}),signal);
export async function hadiths(language:string,category:string,page:number,signal?:AbortSignal) {
  const x=await json<{data:HadithCard[];meta:{last_page:number;total_items:number}}>(HE+'/hadeeths/list/?'+new URLSearchParams({language,category_id:category,page:String(page),per_page:String(pageSize)}),signal);
  if (!Array.isArray(x.data) || !x.meta) throw Error('invalid_source_data');
  return {items:x.data,pages:x.meta.last_page,total:x.meta.total_items};
}
export const hadithDetail = (language:string,id:string,signal?:AbortSignal)=>json<HadithDetail>(HE+'/hadeeths/one?'+new URLSearchParams({language,id}),signal);
export function filterText<T>(items:T[],value:string,fields:(item:T)=>string[]) {
  const query=value.trim().toLocaleLowerCase();
  return query ? items.filter(item=> fields(item).some(field=>field.toLocaleLowerCase().includes(query))) : items;
}
