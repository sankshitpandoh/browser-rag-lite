export type CreateOptions = {
  name?: string;
  model?: string;
  pooling?: 'mean';
  normalize?: boolean;
  topK?: number;
};

export type RagDocument = {
  id?: number | string;
  text: string;
  vector: number[];
};

export type StoredDoc = {
  id: number | string;
  text: string;
  vector: Float32Array;
};

export type RagResult = {
  id: number | string;
  text: string;
  score: number;
};

export type RagDB = {
  addDocuments(texts: string[]): Promise<void>;
  query(queryText: string, topK?: number): Promise<RagResult[]>;
};


