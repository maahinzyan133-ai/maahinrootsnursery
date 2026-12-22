import express from 'express';
import { randomUUID } from 'node:crypto';
import { open, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

export default function registerContentRoutes(app, dependencies) {
  const { pool, ApiError, asyncRoute, requireAdmin, requiredString, positiveInteger, normalizeBoolean } = dependencies;
  const router = express.Router();
  const videoDirectory = fileURLToPath(new URL('../uploads/blog-videos/', import.meta.url));
  const videoUrlPrefix = '/media/blog-videos/';
  const allowedVideoTypes = new Map([
    ['.mp4', 'video/mp4'],
    ['.mov', 'video/quicktime'],
    ['.webm', 'video/webm'],
  ]);
  const videoUpload = multer({
    storage: multer.diskStorage({
      destination: videoDirectory,
      filename: (_req, file, callback) => {
        callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
      },
    }),
    limits: { fileSize: 50 * 1024 * 1024, files: 1, fields: 8, fieldSize: 50000 },
    fileFilter: (_req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      if (allowedVideoTypes.get(extension) !== file.mimetype) {
        callback(new ApiError(422, 'Upload an MP4, MOV, or WebM video.'));
        return;
      }
      callback(null, true);
    },
  });

  function getManagedVideoFilename(videoUrl) {
    if (typeof videoUrl !== 'string' || !videoUrl.startsWith(videoUrlPrefix)) return null;
    const filename = videoUrl.slice(videoUrlPrefix.length);
    return /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}\.(?:mp4|mov|webm)$/i.test(filename)
      ? filename
      : null;
  }

  async function removeVideo(videoUrl) {
    const filename = getManagedVideoFilename(videoUrl);
    if (!filename) return;
    try {
      await unlink(path.join(videoDirectory, filename));
    } catch (error) {
      if (error.code !== 'ENOENT') console.error('Could not remove a blog video:', error);
    }
  }

  function getSubmittedVideoUrl(req) {
    if (req.file) return `${videoUrlPrefix}${req.file.filename}`;
    const videoUrl = typeof req.body?.video_url === 'string' ? req.body.video_url.trim() : '';
    if (!videoUrl) return null;
    if (!getManagedVideoFilename(videoUrl)) {
      throw new ApiError(422, 'The blog video URL is invalid.');
    }
    return videoUrl;
  }

  async function verifyUploadedVideo(file) {
    if (!file) return;
    const handle = await open(file.path, 'r');
    let header;
    try {
      header = Buffer.alloc(12);
      const { bytesRead } = await handle.read(header, 0, header.length, 0);
      header = header.subarray(0, bytesRead);
    } finally {
      await handle.close();
    }
    const extension = path.extname(file.originalname).toLowerCase();
    const isWebm = extension === '.webm' && header.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
    const isMp4 = ['.mp4', '.mov'].includes(extension) && header.toString('ascii', 4, 8) === 'ftyp';
    if (!isWebm && !isMp4) throw new ApiError(422, 'The uploaded file is not a valid MP4, MOV, or WebM video.');
  }

  router.get('/api/blogs', asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT id, title, slug, excerpt, content, image_url, video_url, language, created_at FROM blogs WHERE is_published = 1 ORDER BY created_at DESC');
    res.json(rows.map((row) => ({ ...row, id: String(row.id) })));
  }));

  router.get('/api/admin/blogs', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT * FROM blogs ORDER BY created_at DESC');
    res.json(rows.map((row) => ({ ...row, id: String(row.id), is_published: normalizeBoolean(row.is_published) })));
  }));

  router.post('/api/admin/blogs', requireAdmin, videoUpload.single('video'), asyncRoute(async (req, res) => {
    let videoUrl;
    try {
      const title = requiredString(req.body?.title, 'blog title', 255);
      const slug = requiredString(req.body?.slug, 'blog URL slug', 255).toLowerCase();
      const content = requiredString(req.body?.content, 'blog content', 50000);
      const excerpt = typeof req.body?.excerpt === 'string' ? req.body.excerpt.trim() : null;
      const imageUrl = typeof req.body?.image_url === 'string' ? req.body.image_url.trim() || null : null;
      const language = ['en', 'hi', 'bn'].includes(req.body?.language) ? req.body.language : 'en';
      const published = Number(normalizeBoolean(req.body?.is_published));
      videoUrl = getSubmittedVideoUrl(req);
      await verifyUploadedVideo(req.file);
      const [result] = await pool.execute(
        'INSERT INTO blogs (title, slug, excerpt, content, image_url, video_url, language, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [title, slug, excerpt, content, imageUrl, videoUrl, language, published]
      );
      res.status(201).json({ id: String(result.insertId), title, slug, excerpt, content, image_url: imageUrl, video_url: videoUrl, language, is_published: Boolean(published) });
    } catch (error) {
      if (req.file) await removeVideo(videoUrl ?? `${videoUrlPrefix}${req.file.filename}`);
      throw error;
    }
  }));

  router.patch('/api/admin/blogs/:id', requireAdmin, videoUpload.single('video'), asyncRoute(async (req, res) => {
    let videoUrl;
    try {
      const id = positiveInteger(req.params.id, 'blog ID');
      const title = requiredString(req.body?.title, 'blog title', 255);
      const slug = requiredString(req.body?.slug, 'blog URL slug', 255).toLowerCase();
      const content = requiredString(req.body?.content, 'blog content', 50000);
      const excerpt = typeof req.body?.excerpt === 'string' ? req.body.excerpt.trim() : null;
      const imageUrl = typeof req.body?.image_url === 'string' ? req.body.image_url.trim() || null : null;
      const language = ['en', 'hi', 'bn'].includes(req.body?.language) ? req.body.language : 'en';
      const published = Number(normalizeBoolean(req.body?.is_published));
      videoUrl = getSubmittedVideoUrl(req);
      await verifyUploadedVideo(req.file);
      const [existingRows] = await pool.execute('SELECT video_url FROM blogs WHERE id = ?', [id]);
      if (!existingRows.length) throw new ApiError(404, 'Blog post not found.');
      const [result] = await pool.execute(
        'UPDATE blogs SET title = ?, slug = ?, excerpt = ?, content = ?, image_url = ?, video_url = ?, language = ?, is_published = ? WHERE id = ?',
        [title, slug, excerpt, content, imageUrl, videoUrl, language, published, id]
      );
      if (!result.affectedRows) throw new ApiError(404, 'Blog post not found.');
      if (existingRows[0].video_url !== videoUrl) await removeVideo(existingRows[0].video_url);
    } catch (error) {
      if (req.file) await removeVideo(videoUrl ?? `${videoUrlPrefix}${req.file.filename}`);
      throw error;
    }
    res.json({ updated: true });
  }));

  router.delete('/api/admin/blogs/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'blog ID');
    const [existingRows] = await pool.execute('SELECT video_url FROM blogs WHERE id = ?', [id]);
    if (!existingRows.length) throw new ApiError(404, 'Blog post not found.');
    const [result] = await pool.execute('DELETE FROM blogs WHERE id = ?', [id]);
    if (!result.affectedRows) throw new ApiError(404, 'Blog post not found.');
    await removeVideo(existingRows[0].video_url);
    res.json({ deleted: true });
  }));

  router.post('/api/newsletter', asyncRoute(async (req, res) => {
    const email = requiredString(req.body?.email, 'email', 255).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(422, 'Enter a valid email address.');
    await pool.execute('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [email]);
    res.status(201).json({ subscribed: true });
  }));

  router.get('/api/admin/newsletter', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT id, email, subscribed_at FROM newsletter_subscribers ORDER BY subscribed_at DESC');
    res.json(rows.map((row) => ({ ...row, id: String(row.id) })));
  }));

  router.delete('/api/admin/newsletter/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'subscriber ID');
    const [result] = await pool.execute('DELETE FROM newsletter_subscribers WHERE id = ?', [id]);
    if (!result.affectedRows) throw new ApiError(404, 'Newsletter subscriber not found.');
    res.json({ deleted: true });
  }));

  app.use(router);
}
