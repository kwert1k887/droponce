import { Hono } from 'hono';
import { store } from '../services/store';
import { getFilePath, deleteStoredFile } from '../services/fileService';
import { readFile } from 'fs/promises';

const router = new Hono();

router.get('/:token', async (c) => {
  const token = c.req.param('token');
  const record = store.get(token);

  if (!record) {
    return c.json({ error: 'FILE_NOT_FOUND' }, 404);
  }

  const secondsLeft = Math.max(0, Math.floor((record.expiresAt - Date.now()) / 1000));

  return c.json({
    filename: record.filename,
    size: record.size,
    mimetype: record.mimetype,
    mode: record.mode,
    expiresAt: new Date(record.expiresAt).toISOString(),
    secondsLeft,
  });
});

router.get('/download/:token', async (c) => {
  const token = c.req.param('token');

  const consumed = store.consume(token);

  if (!consumed) {
    return c.json({ error: 'FILE_NOT_FOUND' }, 404);
  }

  const { storedName, filename, mimetype } = consumed;

  try {
    const filePath = getFilePath(storedName);
    const fileBuffer = await readFile(filePath);

    deleteStoredFile(storedName).catch(() => {});

    const encodedFilename = encodeURIComponent(filename).replace(/'/g, "%27");

    return new Response(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': mimetype || 'application/octet-stream',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodedFilename}`,
        'Content-Length': String(fileBuffer.byteLength),
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    })
  } catch {
    return c.json({ error: 'FILE_READ_ERROR' }, 500)
  }
});

export default router;