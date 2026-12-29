import { unzip } from '../index.node.min.mjs';
import * as fs from 'node:fs';
import * as zlib from 'node:zlib';
import test from 'node:test';
import * as assert from 'node:assert';

test('unzip', () => {
  const b = fs.readFileSync('./test/testfile2.zip');
  const out = unzip(b);

  assert.strictEqual(out.length, 2);
  assert.strictEqual(out[0]?.filename, 'package-lock.json');
  assert.strictEqual(out[1]?.filename, 'package.json');
});

test('unzip bytes', async () => {
  const b = fs.readFileSync('./test/testfile.zip');
  const out = unzip(b);

  assert.strictEqual(out.length, 1);

  const file = await out[0]?.read();
  assert.strictEqual(new TextDecoder().decode(file), 'Hello!\n');
  assert.strictEqual(out[0]?.size, file.length);
  assert.strictEqual(out[0]?.crc, zlib.crc32(file));
});

test('rejects encrypted entry', () => {
  const b = new Uint8Array(fs.readFileSync('./test/testfile.zip'));
  // locate central directory header and set encryption flag bit 0
  const cd = new DataView(b.buffer, b.byteOffset).getUint32(b.length - 6, true);
  b[cd + 8] |= 1;

  const out = unzip(b);
  assert.strictEqual(out.length, 1);
  assert.throws(() => out[0]?.read(), /but-unzip~1/);
});

test('unzip zip64', async () => {
  const b = fs.readFileSync('./test/testfile64.zip');
  const out = unzip(b);

  assert.strictEqual(out.length, 1);

  const file = await out[0]?.read();
  assert.strictEqual(new TextDecoder().decode(file), 'This is a long string\n');
});

test('ignores bad file', () => {
  const sizes = [0, 2, 100, 256 ** 2, 256 ** 3];
  for (const size of sizes) {
    const whatever = new Uint8Array(size);

    assert.throws(() => {
      unzip(whatever, () => new Uint8Array());
    });
  }
});

test('opens xlsx file', async () => {
  const b = fs.readFileSync('./test/testfile.xlsx');
  const out = unzip(b);

  assert.strictEqual(out.length, 11);

  const sheet2 = out.find((x) => x.filename === 'xl/worksheets/sheet2.xml');
  assert.ok(sheet2);

  const bytes = await sheet2?.read();
  const s = new TextDecoder().decode(bytes);
  assert.ok(s.startsWith('<?xml version'));
});
