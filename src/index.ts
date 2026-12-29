import { inflateRaw } from '#default-inflate';
export { inflateRaw };

type InflateMethod = (x: Uint8Array) => Promise<Uint8Array> | Uint8Array;

const d = new TextDecoder(),
  e = (c: number) => { throw Error('but-unzip~' + c); };

export const unzip = (a: Uint8Array, i: InflateMethod) => [...iter(a, i)];

export function* iter(raw: Uint8Array, i: InflateMethod = inflateRaw as any) {
  // use var in for-init so helpers stay in scope and minify into one statement
  for (
    var at = raw.length - 21,
      tmp = at - 65536, // used for bounds, then count
      u16 = (o: number) => raw[o += at] | raw[o + 1] << 8,
      u32 = (o: number) => u16(o) + u16(o + 2) * 65536,
      sub = (l: number, o: number) => raw.subarray(at += o, at += l);
    tmp < at-- && u32(0) - 0x06054b50; // reversed cmp avoids esbuild spacing around `-->`
  );

  if (at < tmp) {
    e(2); // bad zip format
  }

  tmp = u16(10);
  at = u32(16);

  while (tmp--) {
    let method = u16(8) & 1 ? 1 : u16(10), // flag bit 0 marks encrypted entries as unsupported
      extraLength = u16(30),
      commentLength = u16(32),
      next = at,
      // evaluate compressed size before jumping to local header
      bytes = sub(u32(20), (at = u32(42), 30 + u16(26) + u16(28)));

    at = next;
    yield {
      size: u32(24),
      crc: u32(16),
      filename: d.decode(sub(u16(28), 46)),
      comment: d.decode(sub(commentLength, extraLength)),
      read: () => method - 8 ? (method ? e(1) : bytes) : i(bytes),
    };
  }
}
