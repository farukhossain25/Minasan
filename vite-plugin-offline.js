import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

async function filesUnder(directory, prefix = '') {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...await filesUnder(path.join(directory, entry.name), relative));
    else files.push(relative);
  }
  return files;
}

export default function minasanOfflinePwa() {
  let root = process.cwd();
  return {
    name: 'minasan-offline-pwa',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    async closeBundle() {
      const dist = path.resolve(root, 'dist');
      const files = (await filesUnder(dist)).filter((file) => file !== 'sw.js').sort();
      const urls = ['/', ...files.map((file) => `/${file.split(path.sep).join('/')}`)];
      const hash = createHash('sha256');
      for (const file of files) {
        hash.update(file);
        hash.update(await fs.readFile(path.join(dist, file)));
      }
      const build = hash.digest('hex').slice(0, 16);
      const serviceWorkerPath = path.join(dist, 'sw.js');
      const source = await fs.readFile(serviceWorkerPath, 'utf8');
      const output = source
        .replace('"__MINASAN_PRECACHE__"', JSON.stringify(urls))
        .replace('"__MINASAN_BUILD__"', JSON.stringify(build));
      await fs.writeFile(serviceWorkerPath, output);
    },
  };
}
