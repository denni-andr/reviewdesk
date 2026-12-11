import { readFile } from 'node:fs/promises';
import { db } from './db.ts';
try { await db.query(await readFile(new URL('../db/001_init.sql',import.meta.url),'utf8')); console.log('Schema initialized'); } finally { await db.end(); }
