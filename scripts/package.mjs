import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const status = spawnSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' });
if (status.error || status.status !== 0) throw new Error('Git is required. Run this from the Git-ready project.');
if (status.stdout.trim()) throw new Error('Review and commit intentional changes before packaging; archives contain committed source only.');
const destination = resolve(root, 'release');
mkdirSync(destination, { recursive: true });
const common = ['README.md', 'START_HERE.md', '.env.example', '.gitignore', 'package.json', 'docker-compose.yml', 'docker', 'scripts', 'docs', 'postman'];
for (const component of ['backend', 'frontend']) {
  const filename = `101578885_comp3123_assignment2_${component}.zip`;
  const result = spawnSync('git', ['archive', '--format=zip', `--prefix=101578885_comp3123_assignment2_reactjs/`, `--output=${resolve(destination, filename)}`, 'HEAD', component, ...common], { cwd: root, encoding: 'utf8' });
  if (result.error || result.status !== 0) throw new Error(`Could not package ${component}`);
  console.log(`Created release/${filename}`);
}
