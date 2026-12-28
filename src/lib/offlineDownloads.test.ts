import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { downloadSurah, getDownloadedAudioBlob, fetchSurahText, isSurahDownloaded } from './offlineDownloads';

describe('explicit offline downloads', () => {
  const folder = '128/ar.alafasy';
  const reciter = 'ar.alafasy';
  let records: Map<string, Map<string, Response>>;
  let failVerse: number;
  let emptyVerse: number;
  let brokenCache: boolean;
  let wrongSurah: boolean;
  let metadataQuota: boolean;
  let requestCount: number;
  const textFixture = () => ({ data: { number: wrongSurah ? 2 : 1, ayahs: Array.from({ length: 7 }, (_, i) => ({ numberInSurah: i + 1, text: 'fixture ' + i })) } });

  beforeEach(() => {
    records = new Map();
    failVerse = 0; emptyVerse = 0; brokenCache = false; wrongSurah = false; metadataQuota = false; requestCount = 0;
    const storage = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (metadataQuota) throw new Error('metadata quota');
        storage.set(key, value);
      },
    });
    vi.stubGlobal('caches', {
      open: async (name: string) => {
        if (!records.has(name)) records.set(name, new Map());
        const data = records.get(name)!;
        return {
          match: async (key: string) => data.get(key)?.clone(),
          put: async (key: string, value: Response) => {
            if (brokenCache && key.endsWith('.mp3')) throw new Error('cache quota');
            data.set(key, value.clone());
          },
          delete: async (key: string) => data.delete(key),
        };
      },
    });
    vi.stubGlobal('fetch', async (url: string) => {
      requestCount++;
      if (url.includes('api.alquran.cloud')) return Response.json(textFixture());
      const num = Number(url.split('/').pop()?.split('.')[0]);
      if (num === failVerse) return new Response('failed', { status: 503 });
      return new Response(num === emptyVerse ? '' : 'audio fixture', { headers: { 'content-type': 'audio/mpeg' } });
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('does not claim completion after failed verse and permits retry from retained cache', async () => {
    failVerse = 3;
    const progress = vi.fn();
    expect((await downloadSurah(1, folder, reciter, progress)).success).toBe(false);
    expect(isSurahDownloaded(1, reciter)).toBe(false);
    expect(progress.mock.calls.some(([p]) => p.phase === 'done')).toBe(false);
    failVerse = 0;
    requestCount = 0;
    expect((await downloadSurah(1, folder, reciter)).success).toBe(true);
    expect(isSurahDownloaded(1, reciter)).toBe(true);
    expect(requestCount).toBe(2); // fresh text and previously failed audio
  });
  it('reads exactly the explicit cached text and audio without network', async () => {
    expect((await downloadSurah(1, folder, reciter)).success).toBe(true);
    requestCount = 0;
    expect(await (await fetchSurahText(1)).json()).toEqual(textFixture());
    const cached = await getDownloadedAudioBlob(folder, 1, 1);
    expect(cached?.size).toBe('audio fixture'.length);
    expect(cached?.type).toBe('audio/mpeg');
    expect(requestCount).toBe(0);
  });
  it('rejects a successful HTTP response containing HTML instead of audio', async () => {
    const original = globalThis.fetch;
    vi.stubGlobal('fetch', async (url: string) => url.endsWith('/2.mp3') ? new Response('<html>Error</html>', {headers:{'content-type':'text/html'}}) : original(url));
    expect((await downloadSurah(1, folder, reciter)).success).toBe(false);
    expect(isSurahDownloaded(1, reciter)).toBe(false);
  });
  it('rejects empty audio', async () => {
    emptyVerse = 2;
    expect((await downloadSurah(1, folder, reciter)).success).toBe(false);
    expect(isSurahDownloaded(1, reciter)).toBe(false);
  });
  it('rejects cache quota failures', async () => {
    brokenCache = true;
    expect((await downloadSurah(1, folder, reciter)).success).toBe(false);
    expect(isSurahDownloaded(1, reciter)).toBe(false);
  });
  it('rejects metadata quota failures', async () => {
    metadataQuota = true;
    expect((await downloadSurah(1, folder, reciter)).success).toBe(false);
    expect(isSurahDownloaded(1, reciter)).toBe(false);
  });
  it('rejects a wrong surah response even if ayah count matches', async () => {
    wrongSurah = true;
    expect((await downloadSurah(1, folder, reciter)).success).toBe(false);
    expect(isSurahDownloaded(1, reciter)).toBe(false);
  });
  it('rejects unavailable Cache Storage', async () => {
    Reflect.deleteProperty(window, 'caches');
    expect((await downloadSurah(1, folder, reciter)).success).toBe(false);
    expect(isSurahDownloaded(1, reciter)).toBe(false);
  });
});
