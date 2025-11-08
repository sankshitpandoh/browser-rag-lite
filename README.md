# browser-rag-lite

A lightweight, browser-only vector database for small-scale RAG pipelines. Add text documents, generate embeddings in-browser, persist to IndexedDB, and query via cosine similarity — no servers or API keys required.

## Features
- In-browser embeddings via `@xenova/transformers`
- IndexedDB persistence using `idb`
- Brute-force cosine similarity search
- Offline-first after initial model load

## Installation
```bash
npm install browser-rag-lite idb
# You should also install the peer dependency in your app:
npm install @xenova/transformers
```

## Quick start
```ts
import { createRagDB } from 'browser-rag-lite';

const db = await createRagDB({ name: 'myRAG' });

await db.addDocuments([
  'Crest automates purchase orders intelligently.',
  "Vendors and warehouses are part of Crest's supply chain system."
]);

const results = await db.query('What does Crest automate?');
console.log(results);
// [ { id, text, score }, ... ]
```

## API
```ts
type CreateOptions = {
  name?: string;                    // default: "ragdb"
  model?: string;                   // default: "Xenova/all-MiniLM-L6-v2"
  pooling?: 'mean';                 // default: "mean"
  normalize?: boolean;              // default: true
  topK?: number;                    // default: 3
};

type RagDB = {
  addDocuments(texts: string[]): Promise<void>;
  query(queryText: string, topK?: number): Promise<Array<{ id: number|string; text: string; score: number }>>;
};
```

## Edge cases
- Empty or whitespace-only documents are skipped.
- If there are no documents, `query` returns `[]`.
- If `topK` exceeds the number of documents, fewer results are returned.

## Build
```bash
npm run build
```

## Test
```bash
npm test
```

## License
MIT © 2025


