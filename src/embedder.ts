import type { CreateOptions } from './types';
import { meanPool, l2Normalize } from './similarity';

// We import lazily inside the loader to avoid side effects when bundling/testing
type FeatureExtractionPipeline = (text: string | string[]) => Promise<unknown>;

let cachedLoader: Promise<FeatureExtractionPipeline> | null = null;

function isNumericArrayLike(x: unknown): x is ArrayLike<number> {
  if (!x || typeof x !== 'object') return false;
  const anyObj = x as { length?: unknown; [k: number]: unknown };
  if (typeof anyObj.length !== 'number') return false;
  if (anyObj.length === 0) return true;
  return typeof anyObj[0] === 'number';
}

function isArrayOfArrayNumbers(x: unknown): x is ArrayLike<ArrayLike<number>> {
  if (!x || typeof x !== 'object') return false;
  const anyObj = x as { length?: unknown; [k: number]: unknown };
  if (typeof anyObj.length !== 'number') return false;
  if (anyObj.length === 0) return true;
  const indexable = anyObj as { [k: number]: unknown };
  const first = indexable[0];
  return isNumericArrayLike(first);
}

async function loadPipeline(model: string): Promise<FeatureExtractionPipeline> {
  if (!cachedLoader) {
    cachedLoader = (async () => {
      const { pipeline } = await import('@xenova/transformers');
      // @ts-expect-error types for transformers.js may vary by version
      const pipe = await pipeline('feature-extraction', model);
      return async (text: string | string[]) => pipe(text);
    })();
  }
  return cachedLoader;
}

export async function embed(
  text: string,
  opts: Pick<CreateOptions, 'model' | 'pooling' | 'normalize'> & { model: string },
): Promise<Float32Array> {
  const pipe = await loadPipeline(opts.model);
  const outputs = await pipe(text);
  // Try to accommodate different output shapes:
  // - Tensor with .data Float32Array
  // - Nested arrays [batch, tokens, dims] or [tokens, dims]
  let vector: Float32Array;
  if (outputs && typeof outputs === 'object') {
    if ('data' in (outputs as Record<string, unknown>)) {
      const maybeData = (outputs as Record<string, unknown>).data;
      if (isNumericArrayLike(maybeData)) {
        const data = maybeData;
      // If this is [1, tokens, dims], we cannot infer shape here; treat as flat and mean-pool later if needed.
      vector = meanPool(data);
      } else {
        throw new Error('embed: unsupported tensor data format');
      }
    } else if (Array.isArray(outputs)) {
      // Likely [tokens, dims] or [1, tokens, dims]
      if (isArrayOfArrayNumbers(outputs)) {
        // Possibly [tokens, dims]
        vector = meanPool(outputs);
      } else if (isNumericArrayLike(outputs)) {
        vector = meanPool(outputs);
      } else {
        throw new Error('embed: unsupported array output format');
      }
    } else {
      // Fallback: serialize numeric fields
      const vals = Object.values(outputs as Record<string, unknown>).filter(
        (v) => typeof v === 'number',
      ) as number[];
      vector = new Float32Array(vals);
    }
  } else {
    throw new Error('embed: unexpected pipeline output');
  }
  if (opts.normalize !== false) {
    vector = l2Normalize(vector);
  }
  return vector;
}


