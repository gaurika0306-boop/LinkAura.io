import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

const db = new Database('nfc_cards.db');

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    company TEXT,
    job_title TEXT,
    about TEXT,
    website TEXT,
    social_links TEXT,
    profile_photo_url TEXT,
    date_created DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const app = express();
const PORT = 3000;

app.use(express.json());

// Setup Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// API Routes

// 1. Create Profile
app.post('/api/profiles', upload.single('profile_photo'), (req, res) => {
  try {
    const { name, phone, email, company, job_title, about, website, social_links } = req.body;
    const id = uuidv4();
    const profile_photo_url = req.file ? `/uploads/${req.file.filename}` : null;

    const stmt = db.prepare(`
      INSERT INTO users (id, name, phone, email, company, job_title, about, website, social_links, profile_photo_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(id, name, phone, email, company, job_title, about, website, social_links, profile_photo_url);

    res.status(201).json({
      id,
      url: `${process.env.APP_URL || 'http://localhost:3000'}/u/${id}`,
      profile_url: `${process.env.APP_URL || 'http://localhost:3000'}/profile/${id}`
    });
  } catch (error) {
    console.error('Error creating profile:', error);
    res.status(500).json({ error: 'Failed to create profile' });
  }
});

// 2. Dynamic VCF Generator
app.get('/u/:id', (req, res) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id) as any;

    if (!user) {
      return res.status(404).send('Profile not found');
    }

    // Generate VCF content
    let vcf = `BEGIN:VCARD
VERSION:3.0
FN:${user.name}
TEL:${user.phone || ''}
EMAIL:${user.email || ''}
ORG:${user.company || ''}
TITLE:${user.job_title || ''}
URL:${user.website || ''}
NOTE:${user.about || ''}
END:VCARD`;

    res.setHeader('Content-Type', 'text/vcard');
    res.setHeader('Content-Disposition', `inline; filename="${user.name.replace(/\s+/g, '_')}.vcf"`);
    res.send(vcf);
  } catch (error) {
    console.error('Error generating VCF:', error);
    res.status(500).send('Internal Server Error');
  }
});

// 3. Get Profile Data (for frontend display)
app.get('/api/profiles/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json(user);
});

// 4. Admin: List all profiles
app.get('/api/admin/profiles', (req, res) => {
  const users = db.prepare('SELECT * FROM users ORDER BY date_created DESC').all();
  res.json(users);
});

// 5. Admin: Delete profile
app.delete('/api/admin/profiles/:id', (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// 6. Shopify Webhook Simulation
app.post('/api/webhooks/shopify', (req, res) => {
  const { id: order_id, customer } = req.body;
  console.log(`New Shopify Order: ${order_id} from ${customer?.email}`);
  
  // In a real app, you'd send an email here using SendGrid/Postmark
  const createLink = `${process.env.APP_URL || 'http://localhost:3000'}/create-profile?order_id=${order_id}`;
  console.log(`Instructions sent to ${customer?.email}: Create your profile at ${createLink}`);
  
  res.status(200).send('Webhook received');
});

// Vite Integration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
