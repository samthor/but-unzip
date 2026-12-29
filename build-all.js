#!/usr/bin/env node

import * as childProcess from 'child_process';
import * as fs from 'fs';

for (const platform of ['node', 'browser']) {
  // compile twice lol
  const firstPass = childProcess.execSync(
    `esbuild --format=esm --minify --bundle --tree-shaking=true --platform=${platform} src/index.ts`,
  );
  const out = childProcess
    .execSync(`esbuild --format=esm --minify --platform=${platform}`, { input: firstPass })
    .toString()
    .trimEnd();

  fs.writeFileSync(`index.${platform}.min.mjs`, out);
  console.info(platform, '=>', Buffer.byteLength(out));
}
