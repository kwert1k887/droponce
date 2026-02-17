import { v4 as uuidv4 } from 'uuid';
import { join, extname } from 'path';
import { unlink, readdir, mkdir } from 'fs/promises';
import { store, type FileMode, type FileRecord } from './store';

export const UPLOAD_DIR = join(process.cwd(), 'uploads');
export const MAX_FILE_SIZE = 500 * 1024 * 1024 // 500MB

export async function ensureUploadDir() {
  try {
    await mkdir(UPLOAD_DIR, { recursive: true });
  } catch {}
}

export interface CreateFileParams {
  filename: string;
  mimetype: string;
  size: number;
  mode: FileMode;
  ttlMinutes: number;
  buffer: ArrayBuffer;
}

export async function saveFile(params: CreateFileParams) {
  const ext = extname(params.filename) || '';
  const storedName = `${uuidv4()}${ext}`;
  const filePath = join(UPLOAD_DIR, storedName);

  await Bun.write(filePath, params.buffer);

  const token = uuidv4();
  const expiresAt = Date.now() + params.ttlMinutes * 60 * 1000;

  const record: FileRecord = {
    token,
    filename: params.filename,
    storedName,
    mimetype: params.mimetype,
    size: params.size,
    mode: params.mode,
    expiresAt,
    used: false,
  }

  store.set(token, record);
  return token;
}

export async function deleteStoredFile(storedName: string) {
  try {
    await unlink(join(UPLOAD_DIR, storedName));
  } catch {}
}

export async function cleanupOrphansOnStart() {
  try {
    const files = await readdir(UPLOAD_DIR);
    for (const file of files) {
      if (file === '.gitkeep') continue;
      await unlink(join(UPLOAD_DIR, file)).catch(() => {});
    }
    if (files.length > 0) {
      console.log(`[startup] Удалено ${files.length} orphan файлов`);
    }
  } catch {}
}

export function getFilePath(storedName: string) {
  return join(UPLOAD_DIR, storedName);
}