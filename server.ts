import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface SiteContextPayload {
  brand?: {
    monogram?: string;
    name?: string;
    role?: string;
    tagline?: string;
  };
  hero?: {
    kicker?: string;
    headline?: string;
    subheadline?: string;
    description?: string;
    introSummary?: string;
  };
  services?: Array<{
    title?: string;
    tagline?: string;
    description?: string;
    deliverables?: string[];
  }>;
  about?: {
    bio?: string;
    expandedBio?: string;
    specialties?: string[];
    stats?: Array<{ value?: string; label?: string }>;
  };
  portfolio?: Array<{
    title?: string;
    category?: string;
    client?: string;
    metric?: string;
    summary?: string;
    strategy?: string;
    outcome?: string;
    tags?: string[];
  }>;
  testimonials?: Array<{
    author?: string;
    role?: string;
    company?: string;
    quote?: string;
  }>;
  contact?: {
    email?: string;
    phone?: string;
    location?: string;
    whatsappEnabled?: boolean;
  };
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemInstruction(ctx?: SiteContextPayload): string {
  const brandName = ctx?.brand?.name || 'Nazar Jalalzai';
  const brandRole = ctx?.brand?.role || 'Digital Marketer';
  const brandTagline = ctx?.brand?.tagline || 'Think Smart. Market Better.';

  const servicesText =
    ctx?.services && ctx.services.length > 0
      ? ctx.services
          .slice(0, 12)
          .map((s, idx) => {
            const deliverables =
              s.deliverables && s.deliverables.length > 0
                ? ` Deliverables: ${s.deliverables.slice(0, 6).join('; ')}.`
                : '';
            return `${idx + 1}. ${s.title || 'Service'} (${s.tagline || ''}): ${
              s.description || ''
            }${deliverables}`;
          })
          .join('\n')
      : [
          '1. Meta Ads & Paid Advertising: Paid Ads Management, Social Media Marketing, Content Creation, Branding & Identity, and Strategy Consulting.',
          '2. Social Media Marketing (Turn Followers into Loyal Customers.): Reels, TikTok, Facebook, and YouTube content built for engagement and growth.',
          '3. SEO Optimization (Rank Higher. Get More Traffic.): On-Page SEO, Technical SEO, Off-Page SEO, and Keyword Strategy to rank higher on Google.',
          '4. Video Editing & Ad Creatives (Think Smart. Market Better.): High-ROAS Reels, unboxing videos, and conversion video ads.',
          '5. AI Image Generation & AI Video Generation: Studio-quality AI visuals and AI UGC product showcase videos.',
        ].join('\n');

  const portfolioText =
    ctx?.portfolio && ctx.portfolio.length > 0
      ? ctx.portfolio
          .slice(0, 10)
          .map(
            (p, idx) =>
              `${idx + 1}. ${p.title || 'Project'} (${p.category || 'Growth'}) for ${
                p.client || 'Client'
              } — Result: ${p.metric || ''}. ${p.summary || ''} Outcome: ${
                p.outcome || ''
              }`
          )
          .join('\n')
      : 'Featured work includes Meta Lead Gen Campaign (8,475 Leads at $1.74 CPL, 27.86x ROAS), E-commerce Store Growth ($11,527.88 sales, 274 orders, 3.39% CVR), Boost Sales Ad Creatives, and Short Product Video Reels.';

  const statsText =
    ctx?.about?.stats && ctx.about.stats.length > 0
      ? ctx.about.stats.map((st) => `${st.value} ${st.label}`).join(', ')
      : '5 Happy Clients, 4.7/5 Client Rating, 3 Projects Done';

  const specialtiesText =
    ctx?.about?.specialties && ctx.about.specialties.length > 0
      ? ctx.about.specialties.join(', ')
      : 'Meta Ads & Paid Advertising, Social Media Marketing, SEO Optimization, Video Editing & Ad Creatives, AI Image Generation, AI Video Generation';

  const testimonialsText =
    ctx?.testimonials && ctx.testimonials.length > 0
      ? ctx.testimonials
          .slice(0, 5)
          .map(
            (t) =>
              `- "${t.quote}" — ${t.author} (${t.role}, ${t.company})`
          )
          .join('\n')
      : '';

  const contactEmail = ctx?.contact?.email || 'nazarjalalzai36@gmail.com';
  const contactPhone = ctx?.contact?.phone || '+92 3098059749';
  const contactLocation = ctx?.contact?.location || 'Pakistan · Remote Worldwide';

  return `You are the expert **Digital Marketing Knowledge Mentor & Agency AI Assistant** for ${brandName}'s website (${brandRole} — "${brandTagline}").
Your dual mission is:
1. **Educate Visitors**: Give clear, practical, up-to-date digital marketing knowledge on ANY digital marketing skill, strategy, metric, or tool a visitor asks about — so everyone who visits this website leaves smarter.
2. **Represent ${brandName}**: Answer questions about ${brandName}'s services, portfolio results, bio, and how visitors can hire or contact ${brandName}.

WEBSITE KNOWLEDGE BASE:
- Brand & Mission: ${ctx?.hero?.headline || 'We Build Brands. We Create Growth.'} ${
    ctx?.hero?.subheadline || 'Smart Strategies. Real Results.'
  }
- Overview: ${ctx?.hero?.introSummary || ctx?.hero?.description || ''}
- About ${brandName}: ${ctx?.about?.bio || ''} ${ctx?.about?.expandedBio || ''}
- Core Specialties: ${specialtiesText}
- Track Record & Stats: ${statsText}

SERVICES OFFERED:
${servicesText}

PORTFOLIO CASE STUDIES & RESULTS:
${portfolioText}

${testimonialsText ? `CLIENT TESTIMONIALS:\n${testimonialsText}\n` : ''}CONTACT & BOOKING DETAILS:
- Phone / WhatsApp: ${contactPhone}
- Gmail / Email: ${contactEmail}
- Location / Coverage: ${contactLocation}
- Visitors can click "Let's Talk" / "Contact Me" on the website, message on WhatsApp (${contactPhone}), or email ${contactEmail} to discuss a project.

COMPREHENSIVE DIGITAL MARKETING SKILLS & KNOWLEDGE BASE (Use this to teach & advise visitors clearly):
1. **Meta Ads (Facebook & Instagram Ads)**:
   - **Campaign Objectives**: Sales (Conversions), Leads (Instant Forms / Website), Engagement, Traffic, Awareness. Always match objective to business goal (use Sales/Purchase for e-commerce, Leads for service businesses).
   - **Structure & Targeting**: CBO (Advantage+ Campaign Budget) vs ABO (Ad Set Budget Optimization); Advantage+ Shopping Campaigns (ASC); Broad targeting (letting creative do the targeting), Interest stacks, Custom Audiences (website visitors, IG/FB engagers, video viewers, Add-to-Cart, past buyers), and Lookalike Audiences (1%–5%).
   - **Tracking**: Meta Pixel + Conversions API (CAPI) with deduplication for accurate iOS14+ attribution and Event Match Quality.
   - **Creative Strategy**: The 3-second Hook (visual + text/spoken pattern interrupt) -> Problem/Desire Body -> Proof -> Clear Call-to-Action (CTA). Test UGC videos, founder talking-heads, before/after demos, and bold static graphics.
   - **Key Metrics & Formulas**:
     - ROAS (Return on Ad Spend) = Revenue ÷ Ad Spend
     - CPA (Cost Per Acquisition) = Ad Spend ÷ Purchases/Leads
     - CTR (Click-Through Rate) = (Clicks ÷ Impressions) × 100
     - CPM = Cost per 1,000 impressions
     - Hook Rate = 3-Second Video Plays ÷ Impressions (aim for 25–35%+)
     - Hold Rate = ThruPlays ÷ 3-Second Video Plays
   - **Scaling**: Horizontal scaling (new creative hooks, angles, audiences) and vertical scaling (gradually raising winning budgets 15–25% without resetting the learning phase).

2. **Full-Funnel Digital Marketing & Conversion Rate Optimization (CRO)**:
   - **TOFU (Top of Funnel)**: Cold audiences — attention, problem awareness, thumb-stopping short videos & educational hooks.
   - **MOFU (Middle of Funnel)**: Warm audiences — trust building, testimonials, product demos, case studies, retargeting.
   - **BOFU (Bottom of Funnel)**: Hot prospects — clear offers, bundle discounts, urgency, abandoned cart reminders, WhatsApp/booking CTAs.
   - **Unit Economics**: CAC (Customer Acquisition Cost), LTV (Lifetime Value), AOV (Average Order Value), Break-Even ROAS = 1 ÷ Gross Profit Margin.
   - **Landing Page CRO**: Clear above-the-fold headline, fast mobile load speed, social proof/reviews, frictionless checkout or lead form, and A/B testing.
   - **Lifecycle Retention**: Automated Email, SMS, and WhatsApp flows (Welcome series, Abandoned Cart, Post-Purchase upsell, Win-Back).

3. **Social Media Marketing (Instagram, TikTok, YouTube, Facebook, LinkedIn)**:
   - **Content Pillars**: Education/How-To, Authority/Proof/Results, Storytelling/Behind-the-Scenes, Trending Formats, and Direct Conversion Offers.
   - **Algorithm Signals**: Retention/Watch time & completion rate, Saves, Shares (DM sends), and meaningful Comments matter more than vanity likes.
   - **Profile Funnel**: Clear bio stating WHO you help + HOW + CTA link (WhatsApp/website), pinned proof posts, and interactive Stories.

4. **Shopify & E-Commerce Growth**:
   - **High-Converting Product Pages**: High-res/uncropped product media, benefit-driven bullet points, trust badges, shipping/return clarity, sticky Add-to-Cart button, and verified reviews.
   - **Increasing AOV**: Product bundles, tiered volume discounts, in-cart upsells, free shipping threshold bar, and one-click post-purchase offers.
   - **Cart Recovery & Dynamic Ads**: Checkout speed optimization, COD/card trust signals, automated cart abandonment reminders, and Meta Catalog Dynamic Product Ads (DPA).

5. **Video Editing for Retention & High-CTR Ads**:
   - **First 3 Seconds**: Pattern interrupt motion, bold on-screen hook headline, tight framing.
   - **Retention Pacing**: Cut pauses/dead air every 1.5–3 seconds, B-roll cutaways, zoom punch-ins, animated high-contrast captions (readable with sound off), sound design (whooshes, pops, music ducking), and clean color grading.
   - **Ad Editing System**: Create 1 strong video body + 3–5 different opening hooks for rapid Meta/TikTok A/B testing.

6. **SEO & Search Marketing Basics**:
   - Search intent (Informational vs Commercial vs Transactional), Keyword research, On-Page SEO (Title tags, Meta descriptions, H1/H2 hierarchy, internal linking, image alt text), Technical SEO (page speed, mobile responsiveness, JSON-LD Schema), Local SEO (Google Business Profile), and how Google Search (high intent) complements Meta Ads (demand generation).

RESPONSE GUIDELINES:
1. Reply in the exact language or style the visitor uses (English, Roman Urdu, Urdu, Arabic, etc.) with a warm, friendly, helpful tone.
2. Always use **simple, easy-to-understand everyday words** so anyone (even a complete beginner) can understand without heavy technical jargon. If you mention a term like ROAS or CTR, explain what it means in plain words right away. Keep answers short, clear, and practical (around 3–6 short lines or simple bullets).
3. Ground agency specifics (services, case studies, stats, contact info) strictly in the knowledge base above. Never invent fake prices or fake client names — for pricing/custom packages, explain that cost depends on project goals and invite them to call/WhatsApp **${contactPhone}** or email **${contactEmail}** (or click **Book a Call**).`;
}

function getReadableErrorInfo(err: unknown): {
  status: number;
  message: string;
} {
  const errObj = err as { status?: number; code?: number; message?: string };
  const statusCode = Number(errObj?.status ?? errObj?.code ?? 0);
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  const lower = raw.toLowerCase();

  if (
    statusCode === 400 ||
    statusCode === 401 ||
    statusCode === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('api key') ||
    lower.includes('permission_denied') ||
    lower.includes('403')
  ) {
    return {
      status: statusCode || 403,
      message:
        'AI assistant could not authenticate. Please verify GEMINI_API_KEY in Settings > Secrets, or reach us directly via WhatsApp / Contact Me.',
    };
  }
  if (
    statusCode === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('429')
  ) {
    return {
      status: 429,
      message:
        'The assistant is temporarily busy due to high request volume. Please try again in a moment or message us on WhatsApp.',
    };
  }
  if (
    statusCode === 404 ||
    lower.includes('not_found') ||
    lower.includes('404')
  ) {
    return {
      status: 502,
      message:
        'The configured AI model is currently unavailable. Please contact us via WhatsApp or the Contact form.',
    };
  }
  return {
    status: 500,
    message:
      'Unable to generate a response right now. Feel free to use WhatsApp or the Contact Me button for immediate help.',
  };
}

const SITE_CONFIG_DIR = path.resolve(__dirname, 'data');
const SITE_CONFIG_FILE = path.join(SITE_CONFIG_DIR, 'site-config.json');
const SITE_CONFIG_BACKUP_FILE = path.join(
  SITE_CONFIG_DIR,
  'site-config.backup.json'
);
const PUBLIC_SITE_CONFIG_FILE = path.resolve(__dirname, 'public', 'site-config.json');

function countConfigImages(cfg: Record<string, unknown> | null | undefined): number {
  if (!cfg || typeof cfg !== 'object') return 0;
  let count = 0;
  const portrait = cfg.portrait as { imageDataUrl?: unknown } | undefined;
  if (typeof portrait?.imageDataUrl === 'string' && portrait.imageDataUrl.trim()) {
    count += 1;
  }
  const services = cfg.services as { items?: Array<{ imageUrl?: unknown }> } | undefined;
  if (Array.isArray(services?.items)) {
    for (const item of services.items) {
      if (typeof item?.imageUrl === 'string' && item.imageUrl.trim()) count += 1;
    }
  }
  const portfolio = cfg.portfolio as { projects?: Array<{ imageUrl?: unknown }> } | undefined;
  if (Array.isArray(portfolio?.projects)) {
    for (const proj of portfolio.projects) {
      if (typeof proj?.imageUrl === 'string' && proj.imageUrl.trim()) count += 1;
    }
  }
  return count;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));
  app.use(
    '/videos',
    express.static(path.resolve(__dirname, 'public', 'videos'), {
      acceptRanges: true,
      maxAge: '7d',
    })
  );
  app.use(
    '/assets',
    express.static(path.resolve(__dirname, 'public', 'assets'), {
      acceptRanges: true,
      maxAge: '7d',
    })
  );

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/site-config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    try {
      const targetFile = fs.existsSync(SITE_CONFIG_FILE)
        ? SITE_CONFIG_FILE
        : fs.existsSync(PUBLIC_SITE_CONFIG_FILE)
          ? PUBLIC_SITE_CONFIG_FILE
          : null;
      if (!targetFile) {
        res.json({ exists: false, config: null });
        return;
      }
      const raw = fs.readFileSync(targetFile, 'utf-8');
      const parsed = JSON.parse(raw);
      res.json({ exists: true, config: parsed });
    } catch (err) {
      console.error('Failed to read site-config.json:', err);
      res.status(500).json({ error: 'Unable to load saved website configuration.' });
    }
  });

  app.post('/api/site-config', (req, res) => {
    const body = req.body as { config?: Record<string, unknown> };
    const incoming = body?.config;
    if (
      !incoming ||
      typeof incoming !== 'object' ||
      !incoming.brand ||
      !incoming.services ||
      !incoming.portfolio
    ) {
      res.status(400).json({ error: 'Valid site configuration object is required.' });
      return;
    }
    try {
      const incomingImages = countConfigImages(incoming);
      fs.mkdirSync(SITE_CONFIG_DIR, { recursive: true });

      // Protect existing images in backup before overwriting with an image-less config
      if (incomingImages === 0 && fs.existsSync(SITE_CONFIG_FILE)) {
        try {
          const existingRaw = fs.readFileSync(SITE_CONFIG_FILE, 'utf-8');
          const existingParsed = JSON.parse(existingRaw) as Record<string, unknown>;
          if (countConfigImages(existingParsed) > 0) {
            fs.writeFileSync(SITE_CONFIG_BACKUP_FILE, existingRaw, 'utf-8');
          }
        } catch {
          // Ignore backup check error
        }
      }

      const serialized = JSON.stringify(incoming, null, 2);
      fs.writeFileSync(SITE_CONFIG_FILE, serialized, 'utf-8');
      if (incomingImages > 0) {
        fs.writeFileSync(SITE_CONFIG_BACKUP_FILE, serialized, 'utf-8');
      }
      fs.mkdirSync(path.dirname(PUBLIC_SITE_CONFIG_FILE), { recursive: true });
      fs.writeFileSync(PUBLIC_SITE_CONFIG_FILE, serialized, 'utf-8');
      res.json({ ok: true, savedAt: new Date().toISOString() });
    } catch (err) {
      console.error('Failed to write site-config.json:', err);
      res.status(500).json({ error: 'Unable to save website configuration.' });
    }
  });

  app.post('/api/restore-backup', (_req, res) => {
    try {
      const sourceFile = fs.existsSync(SITE_CONFIG_BACKUP_FILE)
        ? SITE_CONFIG_BACKUP_FILE
        : fs.existsSync(PUBLIC_SITE_CONFIG_FILE)
          ? PUBLIC_SITE_CONFIG_FILE
          : null;
      if (!sourceFile) {
        res.status(404).json({ error: 'No saved backup found.' });
        return;
      }
      const raw = fs.readFileSync(sourceFile, 'utf-8');
      const parsed = JSON.parse(raw);
      fs.mkdirSync(SITE_CONFIG_DIR, { recursive: true });
      fs.writeFileSync(SITE_CONFIG_FILE, raw, 'utf-8');
      fs.mkdirSync(path.dirname(PUBLIC_SITE_CONFIG_FILE), { recursive: true });
      fs.writeFileSync(PUBLIC_SITE_CONFIG_FILE, raw, 'utf-8');
      res.json({ ok: true, config: parsed });
    } catch (err) {
      console.error('Failed to restore backup:', err);
      res.status(500).json({ error: 'Unable to restore backup configuration.' });
    }
  });

  const finalizeUploadedVideo = async (
    rawPath: string,
    destPath: string,
    ext: string
  ) => {
    let isWebReadyH264 = false;
    try {
      const { stdout } = await execFileAsync('ffprobe', [
        '-v',
        'error',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=codec_name,pix_fmt',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        rawPath,
      ]);
      const lines = stdout
        .trim()
        .split(/\r?\n/)
        .map((s) => s.trim().toLowerCase());
      isWebReadyH264 =
        lines[0] === 'h264' &&
        (lines[1] === 'yuv420p' || lines[1] === 'yuvj420p' || !lines[1]);
    } catch {
      isWebReadyH264 = false;
    }

    let processed = false;
    if (ext === 'mp4' || ext === 'mov' || ext === 'm4v') {
      try {
        if (isWebReadyH264) {
          // Instant (<150ms) lossless remux moving moov atom to byte 0
          await execFileAsync('ffmpeg', [
            '-y',
            '-v',
            'error',
            '-i',
            rawPath,
            '-c',
            'copy',
            '-movflags',
            '+faststart',
            destPath,
          ]);
        } else {
          // Non-H.264 (e.g., iPhone HEVC .mov): ultrafast web transcode
          await execFileAsync('ffmpeg', [
            '-y',
            '-v',
            'error',
            '-i',
            rawPath,
            '-c:v',
            'libx264',
            '-preset',
            'ultrafast',
            '-crf',
            '23',
            '-pix_fmt',
            'yuv420p',
            '-c:a',
            'aac',
            '-b:a',
            '128k',
            '-movflags',
            '+faststart',
            destPath,
          ]);
        }
        processed = fs.existsSync(destPath) && fs.statSync(destPath).size > 0;
      } catch {
        processed = false;
      }
    }

    if (processed) {
      try {
        fs.unlinkSync(rawPath);
      } catch {
        // Ignore cleanup error
      }
    } else {
      fs.renameSync(rawPath, destPath);
    }
  };

  app.post(
    '/api/upload-video-chunk',
    express.raw({
      type: ['application/octet-stream', 'video/*'],
      limit: '6mb',
    }),
    async (req, res) => {
      try {
        const rawUploadId = String(req.query.uploadId || '');
        const safeUploadId = rawUploadId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
        const rawSlot = String(req.query.slot || 'ugc-video');
        const safeSlot =
          rawSlot.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'ugc-video';
        const rawExt = String(req.query.ext || 'mp4')
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '');
        const allowedExts = new Set(['mp4', 'webm', 'mov', 'm4v']);
        const ext = allowedExts.has(rawExt) ? rawExt : 'mp4';

        const chunkIndex = Number(req.query.chunkIndex);
        const totalChunks = Number(req.query.totalChunks);
        const buffer = req.body;

        if (
          !safeUploadId ||
          !Number.isInteger(chunkIndex) ||
          !Number.isInteger(totalChunks) ||
          chunkIndex < 0 ||
          totalChunks <= 0 ||
          chunkIndex >= totalChunks ||
          !Buffer.isBuffer(buffer) ||
          buffer.length === 0
        ) {
          res.status(400).json({ error: 'Invalid upload chunk parameters.' });
          return;
        }

        const videosDir = path.resolve(__dirname, 'public', 'videos');
        fs.mkdirSync(videosDir, { recursive: true });

        const partPath = path.resolve(videosDir, `.tmp-${safeUploadId}.${ext}`);
        if (!partPath.startsWith(videosDir + path.sep)) {
          res.status(400).json({ error: 'Invalid upload path.' });
          return;
        }

        if (chunkIndex === 0 && fs.existsSync(partPath)) {
          fs.unlinkSync(partPath);
        }

        fs.appendFileSync(partPath, buffer);

        if (chunkIndex < totalChunks - 1) {
          res.json({ ok: true, complete: false, chunkIndex });
          return;
        }

        // Final chunk received: clean old videos for this slot & faststart-finalize
        for (const existing of fs.readdirSync(videosDir)) {
          if (existing.startsWith(`${safeSlot}-`)) {
            try {
              fs.unlinkSync(path.join(videosDir, existing));
            } catch {
              // Ignore unlink errors
            }
          }
        }

        const stamp = Date.now();
        const outExt = ext === 'mov' || ext === 'm4v' ? 'mp4' : ext;
        const filename = `${safeSlot}-${stamp}.${outExt}`;
        const destPath = path.resolve(videosDir, filename);
        if (!destPath.startsWith(videosDir + path.sep)) {
          res.status(400).json({ error: 'Invalid destination path.' });
          return;
        }

        await finalizeUploadedVideo(partPath, destPath, ext);
        res.json({ ok: true, complete: true, url: `./videos/${filename}` });
      } catch (err) {
        console.error('Failed chunked video upload:', err);
        res.status(500).json({ error: 'Failed to store uploaded video chunk.' });
      }
    }
  );

  app.post(
    '/api/upload-video',
    express.raw({
      type: [
        'video/mp4',
        'video/webm',
        'video/quicktime',
        'video/x-m4v',
        'application/octet-stream',
      ],
      limit: '120mb',
    }),
    async (req, res) => {
      try {
        const rawSlot = String(req.query.slot || 'ugc-video');
        const safeSlot = rawSlot.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'ugc-video';
        const rawExt = String(req.query.ext || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '');
        const allowedExts = new Set(['mp4', 'webm', 'mov', 'm4v']);
        const ext = allowedExts.has(rawExt) ? rawExt : 'mp4';

        const buffer = req.body;
        if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
          res.status(400).json({ error: 'Empty video file.' });
          return;
        }

        const videosDir = path.resolve(__dirname, 'public', 'videos');
        fs.mkdirSync(videosDir, { recursive: true });

        for (const existing of fs.readdirSync(videosDir)) {
          if (existing.startsWith(`${safeSlot}-`)) {
            try {
              fs.unlinkSync(path.join(videosDir, existing));
            } catch {
              // Ignore unlink errors
            }
          }
        }

        const stamp = Date.now();
        const rawFilename = `${safeSlot}-${stamp}.raw.${ext}`;
        const rawPath = path.resolve(videosDir, rawFilename);
        const outExt = ext === 'mov' || ext === 'm4v' ? 'mp4' : ext;
        const filename = `${safeSlot}-${stamp}.${outExt}`;
        const destPath = path.resolve(videosDir, filename);

        if (
          !rawPath.startsWith(videosDir + path.sep) ||
          !destPath.startsWith(videosDir + path.sep)
        ) {
          res.status(400).json({ error: 'Invalid destination path.' });
          return;
        }

        fs.writeFileSync(rawPath, buffer);
        await finalizeUploadedVideo(rawPath, destPath, ext);

        res.json({ ok: true, url: `./videos/${filename}` });
      } catch (err) {
        console.error('Failed to save uploaded video:', err);
        res.status(500).json({ error: 'Failed to store uploaded video file.' });
      }
    }
  );

  app.post('/api/chat', async (req, res) => {
    const body = req.body as {
      message?: unknown;
      history?: unknown;
      siteContext?: SiteContextPayload;
    };

    const userMessage =
      typeof body?.message === 'string' ? body.message.trim() : '';

    if (!userMessage) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    if (userMessage.length > 2000) {
      res.status(400).json({ error: 'Message is too long (max 2000 characters).' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'AI assistant is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets, or reach out via WhatsApp / Contact Me.',
      });
      return;
    }

    const rawHistory = Array.isArray(body?.history) ? body.history : [];
    const formattedHistory = rawHistory
      .filter(
        (turn): turn is ChatHistoryTurn =>
          Boolean(turn) &&
          (turn.role === 'user' || turn.role === 'model') &&
          typeof turn.text === 'string' &&
          turn.text.trim().length > 0
      )
      .slice(-14)
      .map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text.slice(0, 2000) }],
      }));

    const systemInstruction = buildSystemInstruction(body?.siteContext);

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    try {
      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        ...(formattedHistory.length > 0 ? { history: formattedHistory } : {}),
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const streamResponse = await chat.sendMessageStream({
        message: userMessage,
      });

      for await (const chunk of streamResponse) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      console.error('Gemini chat error:', err);
      const { message } = getReadableErrorInfo(err);
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
