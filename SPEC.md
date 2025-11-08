### Package: browser-rag-lite

---

## 1) Problem Definition
Enable small-scale Retrieval-Augmented Generation (RAG) directly in the browser, without servers or API keys. Developers should be able to:
- Add raw text documents.
- Generate embeddings in-browser.
- Persist vectors and metadata locally (IndexedDB).
- Query for semantically similar documents via cosine similarity.
- Work offline after initial model load.

Constraints:
- Browser-only (no Node.js native APIs at runtime).
- Minimal dependencies and small bundle.
- Reasonable performance up to ~10k documents.

---

## 2) Core Features
1) Document storage
- Store `{ id, text, vector }` in IndexedDB (object store `docs`, keyPath `id`, autoIncrement).
- Persist across sessions.

2) Embeddings
- Use `@xenova/transformers` in the browser.
- Default model: `Xenova/all-MiniLM-L6-v2`.
- Lazy-load and cache the pipeline.
- Async embedding generation.

3) Vector search
- Brute-force cosine similarity search across stored vectors.
- Return top-K results with scores (default K = 3).

4) API ergonomics
- Minimal, fully-typed TypeScript API.
- Pure, small, predictable functions.

5) Offline-first
- After first model load, subsequent use should not require network.

---

## 3) Public API
### Factory
`createRagDB(options?: CreateOptions): Promise<RagDB>`

```ts
export type CreateOptions = {
  name?: string;              // IndexedDB database name (default: "ragdb")
  model?: string;             // Embedding model id (default: "Xenova/all-MiniLM-L6-v2")
  pooling?: 'mean';           // Only 'mean' supported for now
  normalize?: boolean;        // L2-normalize vectors (default: true)
  topK?: number;              // Default K for queries (default: 3)
};

export type RagDB = {
  addDocuments(texts: string[]): Promise<void>;
  query(queryText: string, topK?: number): Promise<RagResult[]>;
};
```

### Data Types
```ts
export type RagDocument = {
  id?: number | string;
  text: string;
  vector: number[]; // Stored as Float32Array internally
};

export type RagResult = {
  id: number | string;
  text: string;
  score: number; // cosine similarity in [0, 1]
};
```

---

## 4) Internal Modules
```
src/
├─ index.ts          // Public API: createRagDB, addDocuments, query
├─ db.ts             // IndexedDB via 'idb': putMany, getAll
├─ embedder.ts       // Load and run transformers pipeline
├─ similarity.ts     // cosineSimilarity, l2Normalize, meanPool
└─ types.ts          // Types shared across modules
```

### db.ts
- Database name default `ragdb`.
- Object store `docs` with `{ id (auto), text, vector(Float32Array) }`.
- Methods:
  - `putMany(texts: string[], vectors: Float32Array[]): Promise<void>`
  - `getAll(): Promise<{ id: number|string; text: string; vector: Float32Array }[]>`

### embedder.ts
- `loadEmbedder(modelId: string)` returns a singleton pipeline.
- `embed(text: string, opts): Promise<Float32Array>`
  - Mean-pool token embeddings to a single vector.
  - Optional L2 normalization.

### similarity.ts
- `cosineSimilarity(a: Float32Array, b: Float32Array): number`
- `l2Normalize(v: Float32Array): Float32Array`
- `meanPool(matrix: number[][]|Float32Array[]|Float32Array): Float32Array`

---

## 5) Inputs / Outputs
- `addDocuments(texts: string[])`: accepts non-empty strings; ignores whitespace-only entries.
- `query(queryText: string, topK?: number)`: non-empty string; returns ordered `RagResult[]` with highest cosine first.
- All methods are asynchronous.

---

## 6) Edge Cases & Behavior
- Empty strings or whitespace-only docs are skipped.
- Duplicate texts are allowed (no dedup in v0).
- If there are no documents, `query` returns `[]`.
- If vectors are of mismatched lengths (should not happen if using single model), those entries are skipped defensively.
- Top-K larger than collection size: return fewer results.
- IndexedDB failures: throw explicit errors with actionable messages.
- Embedding failures: propagate errors with context (“failed to embed …”).

---

## 7) Performance Expectations
- Up to ~10k docs on modern devices with acceptable latency for brute-force search.
- Mean pooling and normalization are O(n).
- Cosine search is O(ND) with N documents and D dims.
- Avoid unnecessary copies; use `Float32Array`.

---

## 8) Configuration Defaults
| Setting   | Default                     |
| --------- | --------------------------- |
| DB Name   | `ragdb`                     |
| Model     | `Xenova/all-MiniLM-L6-v2`   |
| Pooling   | `mean`                      |
| Normalize | `true`                      |
| topK      | `3`                         |

---

## 9) Build & Distribution
- Rollup builds ESM (`dist/index.mjs`) and CJS (`dist/index.cjs`).
- Type declarations emitted via `rollup-plugin-dts` (`dist/index.d.ts`).
- `type: "module"` in package.json; exports map for both import/require.
- Mark `sideEffects: false` for tree-shaking.
- Externalize `@xenova/transformers` and `idb`.

---

## 10) Testing Strategy (Jest)
- jsdom environment with `fake-indexeddb` for DB tests.
- Unit tests for:
  - cosine similarity + normalization
  - db persistence (put/get)
  - query ranking correctness with mocked embedder
- Coverage thresholds ≥ 90% lines/branches/functions.

---

## 11) Security & Privacy
- Data stored locally in the user’s browser only.
- No network calls except for initial model fetch by transformers (first use).
- No PII assumptions; consumers responsible for data safety.

---

## 12) Versioning & Release
- Initial version `v0.1.0`.
- Conventional Commits.
- Changelog maintained manually for this iteration.


