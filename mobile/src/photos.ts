/**
 * Photo storage. Photos are large, so they live in IndexedDB rather than in
 * the localStorage state blob. InspectionItem.photos[] stores "idb:<id>" refs.
 * TODO(backend): upload to object storage (S3/GCS) and sync refs.
 */
const DB = "sightline-photos";
const STORE = "photos";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const r = fn(t.objectStore(STORE));
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

const cache = new Map<string, string>();

export async function putPhoto(dataUrl: string): Promise<string> {
  const id = "idb:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  await tx("readwrite", (s) => s.put(dataUrl, id));
  cache.set(id, dataUrl);
  return id;
}

export async function getPhoto(id: string): Promise<string | null> {
  if (cache.has(id)) return cache.get(id)!;
  const v = (await tx<string | undefined>("readonly", (s) => s.get(id))) ?? null;
  if (v) cache.set(id, v);
  return v;
}

export async function deletePhoto(id: string) {
  cache.delete(id);
  await tx("readwrite", (s) => s.delete(id));
}

export async function clearPhotos() {
  cache.clear();
  await tx("readwrite", (s) => s.clear());
}

/** Downscale a picked/captured image to keep storage small (max 1280px, JPEG q=0.72). */
export function compressImage(file: File, max = 1280, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      c.getContext("2d")!.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
}
