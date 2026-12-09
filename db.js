// Armazenamento local (IndexedDB). Nada daqui sai do aparelho, exceto pelo backup criptografado.
const DB_NAME = 'intensiva';
const DB_VERSION = 1;
export const STORES = ['patients', 'notes', 'shifts', 'myMeds', 'settings'];

let dbPromise;
// O Safari (iPad) fecha a conexão do IndexedDB quando o app vai para segundo plano,
// quando falta memória ou quando outra aba/versão pede atualização. Por isso a conexão
// é reaberta sob demanda e cada operação tenta de novo uma vez se a conexão caiu.
function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const s of STORES) {
          if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const drop = () => { if (dbPromise && dbPromise._db === db) dbPromise = null; };
        db.onclose = drop;
        db.onversionchange = () => { drop(); db.close(); };
        dbPromise._db = db;
        resolve(db);
      };
      req.onerror = () => { dbPromise = null; reject(req.error); };
      req.onblocked = () => console.warn('IndexedDB: abertura bloqueada por outra aba');
    });
  }
  return dbPromise;
}

const closing = e => e && (e.name === 'InvalidStateError' || e.name === 'AbortError' || /closing|closed/i.test(e.message || ''));

function runTx(db, store, mode, fn) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const s = t.objectStore(store);
    const out = fn(s);
    t.oncomplete = () => resolve(out && out.result !== undefined ? out.result : out);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new DOMException('Transação abortada', 'AbortError'));
  });
}

async function tx(store, mode, fn, retry = true) {
  const db = await open();
  try {
    return await runTx(db, store, mode, fn);
  } catch (e) {
    if (retry && closing(e)) {
      if (dbPromise && dbPromise._db === db) dbPromise = null;
      try { db.close(); } catch {}
      return tx(store, mode, fn, false);
    }
    throw e;
  }
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export async function all(store) {
  return tx(store, 'readonly', s => s.getAll());
}
export async function get(store, id) {
  return tx(store, 'readonly', s => s.get(id));
}
export async function put(store, obj) {
  if (!obj.id) obj.id = uid();
  obj.updatedAt = Date.now();
  await tx(store, 'readwrite', s => s.put(obj));
  return obj;
}
export async function del(store, id) {
  // Marca como apagado (para o backup/sincronização saber que foi removido)
  const o = await get(store, id);
  if (!o) return;
  o.deleted = true;
  o.updatedAt = Date.now();
  await tx(store, 'readwrite', s => s.put(o));
}
export async function live(store) {
  return (await all(store)).filter(o => !o.deleted);
}

// ---------- Backup criptografado ----------
const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function keyFrom(password, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function exportBackup(password) {
  const data = {};
  for (const s of STORES) data[s] = await all(s);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFrom(password, salt);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(data)));
  return JSON.stringify({ app: 'intensiva', v: 1, created: new Date().toISOString(), salt: b64(salt), iv: b64(iv), data: b64(ct) });
}

// Junta o backup com o que já existe: para cada item, fica a versão mais recente.
export async function importBackup(text, password) {
  const f = JSON.parse(text);
  if (f.app !== 'intensiva') throw new Error('Arquivo não é um backup do INTENSIVA');
  const key = await keyFrom(password, unb64(f.salt));
  let plain;
  try {
    plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(f.iv) }, key, unb64(f.data));
  } catch {
    throw new Error('Senha incorreta ou arquivo corrompido');
  }
  const data = JSON.parse(dec.decode(plain));
  let added = 0, updated = 0;
  for (const s of STORES) {
    for (const item of data[s] || []) {
      const cur = await get(s, item.id);
      if (!cur) { await tx(s, 'readwrite', st => st.put(item)); added++; }
      else if ((item.updatedAt || 0) > (cur.updatedAt || 0)) { await tx(s, 'readwrite', st => st.put(item)); updated++; }
    }
  }
  return { added, updated };
}
