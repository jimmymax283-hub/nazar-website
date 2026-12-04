const DB_NAME = 'nj_ugc_video_store_v1';
const STORE_NAME = 'videos';
const CHUNK_SIZE_BYTES = 2 * 1024 * 1024; // 2MB chunks avoid proxy limits & timeouts

function openVideoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open DB'));
  });
}

async function saveVideoBlobLocally(slotId: string, file: File): Promise<string> {
  const db = await openVideoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(file, slotId);
    tx.oncomplete = () => resolve(`idb://${slotId}?t=${Date.now()}`);
    tx.onerror = () => reject(tx.error ?? new Error('Failed to store video'));
  });
}

export async function getLocalVideoObjectUrl(idbUrl: string): Promise<string | null> {
  if (!idbUrl.startsWith('idb://')) return null;
  const key = idbUrl.replace(/^idb:\/\//, '').split('?')[0];
  try {
    const db = await openVideoDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const blob = req.result as Blob | undefined;
        resolve(blob ? URL.createObjectURL(blob) : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function uploadUgcVideoFile(
  slotId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ url: string; storedOnServer: boolean }> {
  const extMatch = file.name.toLowerCase().match(/\.([a-z0-9]+)$/);
  const ext = extMatch?.[1] || 'mp4';

  const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE_BYTES));
  const uploadId = `${slotId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  try {
    onProgress?.(5);
    for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
      const start = chunkIndex * CHUNK_SIZE_BYTES;
      const end = Math.min(file.size, start + CHUNK_SIZE_BYTES);
      const chunk = file.slice(start, end);

      const res = await fetch(
        `./api/upload-video-chunk?uploadId=${encodeURIComponent(uploadId)}&slot=${encodeURIComponent(slotId)}&ext=${encodeURIComponent(ext)}&chunkIndex=${chunkIndex}&totalChunks=${totalChunks}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
          },
          body: chunk,
        }
      );

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error(`Chunk ${chunkIndex} failed (${res.status})`);
      }

      const data = (await res.json()) as {
        ok?: boolean;
        complete?: boolean;
        url?: string;
      };

      const pct = Math.min(98, Math.round(((chunkIndex + 1) / totalChunks) * 95));
      onProgress?.(pct);

      if (data.complete && data.ok && data.url) {
        onProgress?.(100);
        return { url: data.url, storedOnServer: true };
      }
    }
  } catch {
    // Fallback cleanly to browser IndexedDB if server route is unavailable (e.g. static host)
  }

  onProgress?.(90);
  const localUrl = await saveVideoBlobLocally(slotId, file);
  onProgress?.(100);
  return { url: localUrl, storedOnServer: false };
}

export function formatVideoDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
