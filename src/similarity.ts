export function l2Normalize(vector: Float32Array): Float32Array {
  let sumSquares = 0;
  for (const v of vector) sumSquares += v * v;
  const norm = Math.sqrt(sumSquares) || 1;
  if (norm === 0) return vector.slice();
  const out = new Float32Array(vector.length);
  for (const [i, value] of vector.entries()) out[i] = value / norm;
  return out;
}

export function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let a2 = 0;
  let b2 = 0;
  for (let i = 0; i < len; i++) {
    const ai = a[i]!;
    const bi = b[i]!;
    dot += ai * bi;
    a2 += ai * ai;
    b2 += bi * bi;
  }
  const denom = Math.sqrt(a2) * Math.sqrt(b2);
  if (denom === 0) return 0;
  return dot / denom;
}

function isNumericArrayLike(
  x: ArrayLike<number> | ArrayLike<ArrayLike<number>>,
): x is ArrayLike<number> {
  const first = (x as { [k: number]: unknown })[0];
  return typeof first === 'number' || (x.length as number) === 0;
}

export function meanPool(matrix: ArrayLike<number> | ArrayLike<ArrayLike<number>>): Float32Array {
  // Supports either a flat vector (returns copy) or a matrix of token vectors
  // If matrix is 1D, return Float32Array copy
  if (isNumericArrayLike(matrix)) {
    const arr = matrix;
    const out = new Float32Array(arr.length);
    for (let i = 0; i < arr.length; i++) out[i] = arr[i] as number;
    return out;
  }
  const rows = matrix as ArrayLike<ArrayLike<number>>;
  const numRows = rows.length as number;
  if (numRows === 0) return new Float32Array(0);
  const firstRow = rows[0] as ArrayLike<number>;
  const numCols = firstRow.length as number;
  const out = new Float32Array(numCols);
  for (let r = 0; r < numRows; r++) {
    const row = rows[r] as ArrayLike<number>;
    for (let c = 0; c < numCols; c++) {
      out[c] += (row[c] as number);
    }
  }
  for (let c = 0; c < numCols; c++) {
    out[c] /= numRows;
  }
  return out;
}


