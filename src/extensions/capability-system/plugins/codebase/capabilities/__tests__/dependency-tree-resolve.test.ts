import { describe, it, expect } from 'vitest';

import {
  resolveInAllFiles,
  resolveTypedCounterpart,
  TYPED_EXTENSIONS,
} from '../dependency-tree-resolve.ts';

const allFiles = new Set([
  '/dir/a.ts',
  '/dir/a.js',
  '/dir/b.ts',
  '/dir/sub/c.ts',
  '/dir/sub/c.js',
  '/dir/other.tsx',
]);

describe('resolveInAllFiles', () => {
  it('resolves relative specifier to existing .ts file', () => {
    const result = resolveInAllFiles('./a', '/dir/referrer.js', allFiles);
    expect(result).toBe('/dir/a.ts');
  });
  it('resolves relative specifier with .js extension to typed twin', () => {
    const result = resolveInAllFiles('./b.js', '/dir/referrer.ts', allFiles);
    expect(result).toBe('/dir/b.ts');
  });
  it('resolves subdirectory specifier to the literal .js file when it exists', () => {
    // Literal file wins over typed twin when both exist
    const result = resolveInAllFiles('./sub/c.js', '/dir/referrer.ts', allFiles);
    expect(result).toBe('/dir/sub/c.js');
  });
  it('returns null for external package specifier', () => {
    const result = resolveInAllFiles('lodash', '/dir/referrer.ts', allFiles);
    expect(result).toBeNull();
  });
  it('returns null for non-existent file', () => {
    const result = resolveInAllFiles('./missing', '/dir/referrer.ts', allFiles);
    expect(result).toBeNull();
  });
  it('returns null for absolute non-relative non-dot', () => {
    const result = resolveInAllFiles('/absolute', '/dir/referrer.ts', allFiles);
    // '/absolute' starts with '/', base = resolve(refDir, '/absolute') = '/absolute'
    // not in allFiles, so null
    expect(result).toBeNull();
  });
});

describe('resolveTypedCounterpart', () => {
  it('maps .js to .ts', () => {
    const result = resolveTypedCounterpart('/dir/a.js', allFiles);
    expect(result).toBe('/dir/a.ts');
  });
  it('maps .jsx to .tsx', () => {
    const result = resolveTypedCounterpart('/dir/other.jsx', new Set(['/dir/other.tsx']));
    expect(result).toBe('/dir/other.tsx');
  });
  it('maps .mjs to .mts', () => {
    const result = resolveTypedCounterpart('/dir/x.mjs', new Set(['/dir/x.mts']));
    expect(result).toBe('/dir/x.mts');
  });
  it('returns null when no typed twin exists', () => {
    const result = resolveTypedCounterpart('/dir/a.js', new Set(['/dir/a.ts']));
    // actually a.ts exists
    expect(result).toBe('/dir/a.ts');
    const result2 = resolveTypedCounterpart('/dir/a.js', new Set());
    expect(result2).toBeNull();
  });
  it('does not map files without JS extension', () => {
    const result = resolveTypedCounterpart('/dir/a.ts', allFiles);
    expect(result).toBeNull();
  });
});

describe('TYPED_EXTENSIONS', () => {
  it('contains the expected mappings', () => {
    expect(TYPED_EXTENSIONS).toContainEqual(['.js', '.ts']);
    expect(TYPED_EXTENSIONS).toContainEqual(['.jsx', '.tsx']);
    expect(TYPED_EXTENSIONS).toContainEqual(['.mjs', '.mts']);
  });
});
