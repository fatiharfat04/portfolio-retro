import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_PORTFOLIO } from './src/data/defaultPortfolio.ts';
import type { ContactMessage, PortfolioData } from './src/types/portfolio.ts';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const PORTFOLIO_FILE = path.resolve(DATA_DIR, 'portfolio.json');
const MESSAGES_FILE = path.resolve(DATA_DIR, 'messages.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'auth.json');

// Session signing secret: uses env var if set, otherwise a fresh ephemeral 256-bit key in memory.
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const REVOKED_JTI = new Set<string>();

// Simple in-memory rate limit for auth attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function ensureDataDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(PORTFOLIO_FILE)) {
    fs.writeFileSync(PORTFOLIO_FILE, JSON.stringify(DEFAULT_PORTFOLIO, null, 2), 'utf8');
  }
  if (!fs.existsSync(MESSAGES_FILE)) {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify([], null, 2), 'utf8');
  }
}

function readPortfolio(): PortfolioData {
  ensureDataDirs();
  try {
    const raw = fs.readFileSync(PORTFOLIO_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      personal: { ...DEFAULT_PORTFOLIO.personal, ...(parsed.personal || {}) },
      hero: { ...DEFAULT_PORTFOLIO.hero, ...(parsed.hero || {}) },
      skills: Array.isArray(parsed.skills) ? parsed.skills : DEFAULT_PORTFOLIO.skills,
      projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PORTFOLIO.projects,
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline : DEFAULT_PORTFOLIO.timeline,
      certificates: Array.isArray(parsed.certificates)
        ? parsed.certificates
        : DEFAULT_PORTFOLIO.certificates,
      socials: Array.isArray(parsed.socials) ? parsed.socials : DEFAULT_PORTFOLIO.socials,
      theme: { ...DEFAULT_PORTFOLIO.theme, ...(parsed.theme || {}) },
    };
  } catch {
    return DEFAULT_PORTFOLIO;
  }
}

function writePortfolio(data: PortfolioData): void {
  ensureDataDirs();
  fs.writeFileSync(PORTFOLIO_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function readMessages(): ContactMessage[] {
  ensureDataDirs();
  try {
    const raw = fs.readFileSync(MESSAGES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeMessages(messages: ContactMessage[]): void {
  ensureDataDirs();
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
}

function isSafeUrl(url: string | undefined): boolean {
  if (!url || url.trim() === '') return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizePortfolioUrls(data: PortfolioData): PortfolioData {
  const cleanUrl = (u: string | undefined) => (isSafeUrl(u) ? (u || '').trim() : '');
  return {
    ...data,
    personal: {
      ...data.personal,
      resumeUrl: cleanUrl(data.personal.resumeUrl),
      avatarImage: cleanUrl(data.personal.avatarImage) || DEFAULT_PORTFOLIO.personal.avatarImage,
      heroImage: cleanUrl(data.personal.heroImage) || DEFAULT_PORTFOLIO.personal.heroImage,
      hardwareImage: cleanUrl(data.personal.hardwareImage) || DEFAULT_PORTFOLIO.personal.hardwareImage,
    },
    projects: data.projects.map((p) => ({
      ...p,
      thumbnailUrl: cleanUrl(p.thumbnailUrl),
      githubUrl: cleanUrl(p.githubUrl),
      liveUrl: cleanUrl(p.liveUrl),
      screenshots: (p.screenshots || []).map(cleanUrl).filter(Boolean),
    })),
    certificates: data.certificates.map((c) => ({
      ...c,
      credentialUrl: cleanUrl(c.credentialUrl),
      imageUrl: cleanUrl(c.imageUrl),
    })),
    socials: data.socials.map((s) => ({
      ...s,
      url: cleanUrl(s.url),
    })),
  };
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    return 'env';
  }
  if (fs.existsSync(AUTH_FILE)) {
    return 'claimed';
  }
  return 'unclaimed';
}

function safeEqualDigest(aStr: string, bStr: string): boolean {
  const a = crypto.createHash('sha256').update(aStr).digest();
  const b = crypto.createHash('sha256').update(bStr).digest();
  return crypto.timingSafeEqual(a, b);
}

function verifyPasscode(candidate: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass && envPass.length > 0) {
    return safeEqualDigest(candidate, envPass) || safeEqualDigest(candidate.trim(), envPass);
  }
  if (!fs.existsSync(AUTH_FILE)) return false;
  try {
    const stored = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) as {
      salt: string;
      hash: string;
    };
    const storedHash = Buffer.from(stored.hash, 'hex');
    const exactHash = crypto.scryptSync(candidate, stored.salt, 64);
    if (exactHash.length === storedHash.length && crypto.timingSafeEqual(exactHash, storedHash)) {
      return true;
    }
    const trimmedHash = crypto.scryptSync(candidate.trim(), stored.salt, 64);
    return trimmedHash.length === storedHash.length && crypto.timingSafeEqual(trimmedHash, storedHash);
  } catch {
    return false;
  }
}

function issueToken(): string {
  const payload = {
    role: 'admin',
    jti: crypto.randomUUID(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): { valid: boolean; jti?: string } {
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      jti?: string;
      exp?: number;
    };
    if (payload.role !== 'admin' || !payload.jti || !payload.exp) return { valid: false };
    if (Date.now() > payload.exp) return { valid: false };
    if (REVOKED_JTI.has(payload.jti)) return { valid: false };
    return { valid: true, jti: payload.jti };
  } catch {
    return { valid: false };
  }
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const verified = verifyToken(token);
  if (!verified.valid) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  next();
}

function isPrivateHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower === '127.0.0.1' || lower === '::1' || lower.endsWith('.local')) {
    return true;
  }
  if (/^10\./.test(lower) || /^192\.168\./.test(lower) || /^169\.254\./.test(lower)) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(lower)) {
    return true;
  }
  return false;
}

function detectImageType(buf: Buffer): 'png' | 'jpg' | 'webp' | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

async function startServer(): Promise<void> {
  ensureDataDirs();
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  app.use('/uploads', (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  }, express.static(UPLOADS_DIR));

  // Public portfolio read
  app.get('/api/portfolio', (_req, res) => {
    res.json(readPortfolio());
  });

  // Auth status
  app.get('/api/auth/status', (req, res) => {
    const token = extractBearer(req);
    const verified = token ? verifyToken(token) : { valid: false };
    res.json({
      authenticated: verified.valid,
      mode: getAuthMode(),
    });
  });

  // One-time admin passcode setup (only when env var unset and auth.json missing)
  app.post('/api/auth/setup', (req, res) => {
    if (getAuthMode() !== 'unclaimed') {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const { passcode } = (req.body || {}) as { passcode?: unknown };
    if (typeof passcode !== 'string' || passcode.trim().length < 8 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 8 and 128 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
    try {
      fs.writeFileSync(AUTH_FILE, JSON.stringify({ salt, hash }, null, 2), {
        encoding: 'utf8',
        flag: 'wx',
      });
    } catch {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    res.status(201).json({ token: issueToken(), mode: 'claimed' });
  });

  // Admin sign-in
  app.post('/api/auth/login', (req, res) => {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const record = loginAttempts.get(ip);
    if (record && now < record.resetAt && record.count >= 10) {
      res.status(429).json({ error: 'Too many login attempts. Try again in 15 minutes.' });
      return;
    }

    const mode = getAuthMode();
    if (mode === 'unclaimed') {
      res.status(400).json({ error: 'Admin passcode has not been initialized yet.' });
      return;
    }

    const { passcode } = (req.body || {}) as { passcode?: unknown };
    if (typeof passcode !== 'string' || !verifyPasscode(passcode)) {
      const nextCount = record && now < record.resetAt ? record.count + 1 : 1;
      loginAttempts.set(ip, { count: nextCount, resetAt: now + 15 * 60 * 1000 });
      res.status(401).json({ error: 'Invalid passcode.' });
      return;
    }

    loginAttempts.delete(ip);
    res.json({ token: issueToken(), mode });
  });

  // Logout (revoke current token)
  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearer(req);
    if (token) {
      const verified = verifyToken(token);
      if (verified.valid && verified.jti) {
        REVOKED_JTI.add(verified.jti);
      }
    }
    res.json({ ok: true });
  });

  // Update portfolio (protected)
  app.put('/api/portfolio', requireAdmin, (req, res) => {
    const payload = req.body as PortfolioData;
    if (!payload || typeof payload !== 'object' || !payload.personal || !payload.hero) {
      res.status(400).json({ error: 'Invalid portfolio payload.' });
      return;
    }
    const sanitized = sanitizePortfolioUrls(payload);
    writePortfolio(sanitized);
    res.json(sanitized);
  });

  // Reset portfolio to defaults (protected)
  app.post('/api/portfolio/reset', requireAdmin, (_req, res) => {
    writePortfolio(DEFAULT_PORTFOLIO);
    res.json(DEFAULT_PORTFOLIO);
  });

  // Upload image (protected, validates magic bytes and confines path)
  app.post('/api/upload', requireAdmin, (req, res) => {
    const { dataUrl } = (req.body || {}) as { dataUrl?: unknown };
    if (typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Missing image data.' });
      return;
    }
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPEG, or WEBP images are supported.' });
      return;
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 2 * 1024 * 1024) {
      res.status(413).json({ error: 'Image must be 2 MB or smaller.' });
      return;
    }
    const detected = detectImageType(buffer);
    if (!detected) {
      res.status(400).json({ error: 'File contents do not match a valid image format.' });
      return;
    }
    const safeFilename = `${crypto.randomUUID()}.${detected}`;
    const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid file destination.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${safeFilename}` });
  });

  // Public contact submission
  app.post('/api/contact', async (req, res) => {
    const { name, email, subject, message } = (req.body || {}) as Record<string, unknown>;
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof subject !== 'string' ||
      typeof message !== 'string'
    ) {
      res.status(400).json({ error: 'All contact fields are required.' });
      return;
    }
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      res.status(400).json({ error: 'Name must be between 2 and 100 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 150) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (cleanSubject.length < 2 || cleanSubject.length > 160) {
      res.status(400).json({ error: 'Subject must be between 2 and 160 characters.' });
      return;
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 3000) {
      res.status(400).json({ error: 'Message must be between 10 and 3000 characters.' });
      return;
    }

    const entry: ContactMessage = {
      id: crypto.randomUUID(),
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
      createdAt: new Date().toISOString(),
      read: false,
    };

    const existing = readMessages();
    writeMessages([entry, ...existing].slice(0, 200));

    // Optional external webhook relay if configured safely via HTTPS
    const webhookRaw = process.env.CONTACT_WEBHOOK_URL?.trim();
    if (webhookRaw) {
      try {
        const parsedWebhook = new URL(webhookRaw);
        if (parsedWebhook.protocol === 'https:' && !isPrivateHostname(parsedWebhook.hostname)) {
          const relay = await fetch(parsedWebhook.toString(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry),
          });
          if (relay.ok) {
            res.status(201).json({
              ok: true,
              deliveryMode: 'webhook',
              message: 'Message saved to the portfolio inbox and forwarded via configured webhook.',
            });
            return;
          }
        }
      } catch {
        // Fall through honestly to local inbox confirmation
      }
    }

    res.status(201).json({
      ok: true,
      deliveryMode: 'inbox',
      message:
        'Message saved to the server inbox (/admin). Note: external email SMTP/webhook delivery is not configured on this server.',
    });
  });

  // Admin message management
  app.get('/api/messages', requireAdmin, (_req, res) => {
    res.json(readMessages());
  });

  app.patch('/api/messages/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const messages = readMessages();
    const updated = messages.map((m) => (m.id === id ? { ...m, read: !m.read } : m));
    writeMessages(updated);
    res.json(updated);
  });

  app.delete('/api/messages/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const filtered = readMessages().filter((m) => m.id !== id);
    writeMessages(filtered);
    res.json(filtered);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RETRO//FUTURE server listening on http://localhost:${PORT}`);
  });
}

startServer();
