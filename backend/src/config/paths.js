import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const BACKEND_ROOT = path.resolve(here, '../..');
export const CV_DIR = path.join(BACKEND_ROOT, 'uploads', 'cv');
export const IJAZAH_DIR = path.join(BACKEND_ROOT, 'uploads', 'ijazah');

fs.mkdirSync(CV_DIR, { recursive: true });
fs.mkdirSync(IJAZAH_DIR, { recursive: true });
