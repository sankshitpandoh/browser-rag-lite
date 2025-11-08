// Polyfill structuredClone for environments where it's missing (e.g., JSDOM)
if (typeof (globalThis as any).structuredClone !== 'function') {
  (globalThis as any).structuredClone = (value: unknown) => {
    if (value instanceof ArrayBuffer) return value.slice(0);
    if (ArrayBuffer.isView(value)) {
      // Typed arrays: create a new instance with copied buffer
      const view = value as any;
      const Ctor = view.constructor as any;
      return new Ctor(view);
    }
    return JSON.parse(JSON.stringify(value));
  };
}

// Initialize a fake IndexedDB environment for tests
import 'fake-indexeddb/auto';


