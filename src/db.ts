import type { StoredDoc } from './types';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

type DocRecord = {
  id?: number;
  text: string;
  vector: Float32Array;
};

interface RagDBSchema extends DBSchema {
  docs: {
    key: number;
    value: DocRecord & { id: number };
    indexes: { by_text: string };
  };
}

const STORE = 'docs';

export async function openDatabase(name: string): Promise<IDBPDatabase<RagDBSchema>> {
  return openDB<RagDBSchema>(name, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('by_text', 'text', { unique: false });
      }
    },
  });
}

export async function putMany(
  db: IDBPDatabase<RagDBSchema>,
  texts: string[],
  vectors: Float32Array[],
): Promise<void> {
  if (texts.length !== vectors.length) {
    throw new Error(`putMany: texts (${texts.length}) and vectors (${vectors.length}) length mismatch`);
  }
  const tx = db.transaction(STORE, 'readwrite');
  const store = tx.objectStore(STORE);
  for (let i = 0; i < texts.length; i++) {
    const text = texts[i].trim();
    if (!text) continue;
    const vector = vectors[i];
    // Clone vector to detach from underlying ArrayBuffer mutations
    const vectorClone = new Float32Array(vector.length);
    vectorClone.set(vector);
    const record: DocRecord = { text, vector: vectorClone };
    await store.add(record as unknown as RagDBSchema['docs']['value']);
  }
  await tx.done;
}

export async function getAll(db: IDBPDatabase<RagDBSchema>): Promise<StoredDoc[]> {
  const tx = db.transaction(STORE, 'readonly');
  const store = tx.objectStore(STORE);
  const all = await store.getAll();
  await tx.done;
  return all.map((r) => ({
    id: r.id,
    text: r.text,
    vector:
      r.vector instanceof Float32Array
        ? r.vector
        : new Float32Array(r.vector as unknown as ArrayLike<number>),
  }));
}


