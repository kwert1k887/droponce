import { Hono } from 'hono';
import { z } from 'zod';
import { saveFile, MAX_FILE_SIZE } from '../services/fileService';

const router = new Hono();

const UploadSchema = z.object({
  mode: z.enum(['once', 'timed']),
  ttl: z.coerce.number().min(1).max(1440).default(60),
})

router.post('/', async (c) => {
  try {
    const body = await c.req.parseBody();

    const file = body['file']
    if (!file || typeof file === 'string') {
      return c.json({ error: 'FILE_REQUIRED' }, 400);
    }

    if (file.size > MAX_FILE_SIZE) {
      return c.json({ error: 'FILE_TOO_LARGE', maxMb: 500 }, 413);
    }

    if (file.size === 0) {
      return c.json({ error: 'FILE_EMPTY' }, 400);
    }

    const parsed = UploadSchema.safeParse({
      mode: body['mode'],
      ttl: body['ttl'],
    });

    if (!parsed.success) {
      return c.json({ error: 'INVALID_PARAMS', details: parsed.error.flatten() }, 400)
    }

    const { mode, ttl } = parsed.data;

    const ttlMinutes = mode === 'once' ? 60 * 24 : ttl;

    const buffer = await file.arrayBuffer();

    const token = await saveFile({
      filename: file.name,
      mimetype: file.type || 'application/octet-stream',
      size: file.size,
      mode,
      ttlMinutes,
      buffer,
    });

    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();

    return c.json({
      token,
      url: `${baseUrl}/d/${token}`,
      mode,
      expiresAt,
      filename: file.name,
      size: file.size,
    }, 201);

  } catch (err) {
    console.error('[upload] Error:', err)
    return c.json({ error: 'SERVER_ERROR' }, 500)
  }
});

export default router;