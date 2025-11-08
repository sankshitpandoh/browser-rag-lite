// Polyfill structuredClone for environments where it's missing (e.g., JSDOM)
if (typeof (globalThis as any).structuredClone !== 'function') {
  (globalThis as any).structuredClone = (value: unknown) => {
    if (value instanceof ArrayBuffer) return value.slice(0);
    if (ArrayBuffer.isView(value)) {
      // Typed arrays: create a new instance with copied buffer
      const view = value as ArrayBufferView;
      const Ctor = (value as { constructor: new (buf: ArrayBufferLike, byteOffset?: number, length?: number) => unknown }).constructor as any;
      if ('byteOffset' in view && 'byteLength' in view) {
        return new Ctor(view.buffer.slice(0), (view as any).byteOffset, (view as any).length);
      }
      return new Ctor((view as any).buffer.slice(0));
    }
    return JSON.parse(JSON.stringify(value));
  };
}

// Initialize a fake IndexedDB environment for tests
import 'fake-indexeddb/auto';


