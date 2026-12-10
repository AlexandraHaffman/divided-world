import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
const source = new URL('../data/characters/', import.meta.url);
const target = new URL('../data/catalog/', import.meta.url);
const files = (await readdir(source)).filter(f => f.endsWith('.json')).sort();
if (!files.length) throw new Error('No character dossiers found');
const records = await Promise.all(files.map(async file => {
  const record = JSON.parse(await readFile(new URL(encodeURIComponent(file), source), 'utf8'));
  if (!record.id || !record.name) throw new Error('Invalid dossier: ' + file);
  return record;
}));
if (new Set(records.map(r => r.id)).size !== records.length) throw new Error('Duplicate character IDs');
await mkdir(target, { recursive: true });
await writeFile(new URL('characters-full.json', target), JSON.stringify({ count: records.length, characters: records }, null, 2) + '\n');
const compact = records.map(({id,name,faction,subfaction,role,status,stats,card_bio,biography,current_status}) => ({id,name,faction,subfaction,role,status,stats,card_bio,biography,current_status}));
for (let i = 0; i < compact.length; i += 10) {
  const part = String(i / 10 + 1).padStart(2, '0');
  await writeFile(new URL('part-' + part + '.json', target), JSON.stringify(compact.slice(i,i+10), null, 2) + '\n');
}
console.log('Catalog generated: ' + records.length + ' characters');
