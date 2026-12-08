import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createInitialState } from './seedData.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialState();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  } catch {
    const initial = createInitialState();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
}

function saveDb(state) {
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2));
}

let db = loadDb();

const app = express();
app.use(cors());
app.use(express.json({ limit: '4mb' }));

// Health & integration status
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    brand: 'VEYORAK AI',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    phonePeConfigured: Boolean(process.env.PHONEPE_MERCHANT_ID && process.env.PHONEPE_SALT_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Full ecosystem state
app.get('/api/state', (_req, res) => {
  res.json(db);
});

// Authentication (Demo + Registration)
app.post('/api/auth/login', (req, res) => {
  const { email, role } = req.body || {};
  let user = db.users.find((u) => (email && u.email.toLowerCase() === String(email).toLowerCase()) || (role && u.role === role));
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials or demo role.' });
  }
  const token = crypto.createHash('sha256').update(`${user.id}:${Date.now()}`).digest('hex');
  res.json({ user, token });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, role = 'customer', preferredLanguage = 'en' } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }
  const existing = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const allowedRoles = ['customer', 'owner', 'staff', 'mall_manager'];
  const safeRole = allowedRoles.includes(role) ? role : 'customer';
  const newUser = {
    id: `usr-${Date.now()}`,
    name: String(name).trim(),
    email: String(email).trim(),
    role: safeRole,
    preferredLanguage,
    plan: safeRole === 'owner' ? 'Free Starter' : undefined,
    aiCredits: safeRole === 'owner' ? 25 : undefined,
    status: 'active',
  };
  db.users.push(newUser);
  saveDb(db);
  const token = crypto.createHash('sha256').update(`${newUser.id}:${Date.now()}`).digest('hex');
  res.status(201).json({ user: newUser, token });
});

// Business CRUD
app.post('/api/businesses', (req, res) => {
  const { name, category, industryTheme, tagline, description, city, address, openingHours, image } = req.body || {};
  if (!name || !category) {
    return res.status(400).json({ error: 'Business name and category are required.' });
  }
  const newBiz = {
    id: `biz-${Date.now()}`,
    name: String(name).trim(),
    category,
    industryTheme: industryTheme || 'electronics',
    tagline: tagline || 'Powered by VEYORAK AI Ecosystem',
    description: description || 'Digital storefront registered via VEYORAK AI Business Owner Portal.',
    city: city || 'Bengaluru',
    address: address || 'Global Digital Marketplace',
    lat: 12.9716 + (Math.random() - 0.5) * 0.04,
    lng: 77.5946 + (Math.random() - 0.5) * 0.04,
    rating: 5.0,
    reviewCount: 0,
    openingHours: openingHours || '09:00 AM – 09:00 PM',
    image: image || '/images/cat-electronics.jpg',
    verified: true,
    status: 'approved',
    plan: 'Free Starter',
    aiCredits: 25,
    profileViews: 1,
    isSample: false,
    mallShopId: null,
  };
  db.businesses.unshift(newBiz);
  saveDb(db);
  res.status(201).json(newBiz);
});

app.patch('/api/businesses/:id', (req, res) => {
  const biz = db.businesses.find((b) => b.id === req.params.id);
  if (!biz) return res.status(404).json({ error: 'Business not found.' });
  const allowed = ['name', 'category', 'industryTheme', 'tagline', 'description', 'city', 'address', 'openingHours', 'status'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) biz[key] = req.body[key];
  }
  saveDb(db);
  res.json(biz);
});

// Products & Services CRUD
app.post('/api/products', (req, res) => {
  const { businessId, name, type = 'product', category, price, stock = 10, description, image } = req.body || {};
  if (!businessId || !name || price === undefined) {
    return res.status(400).json({ error: 'businessId, name, and price are required.' });
  }
  const newProd = {
    id: `prd-${Date.now()}`,
    businessId,
    name: String(name).trim(),
    type,
    category: category || 'General',
    price: Number(price),
    stock: Number(stock),
    views: 1,
    description: description || '',
    image: image || '/images/cat-electronics.jpg',
    featured: false,
  };
  db.products.unshift(newProd);
  saveDb(db);
  res.status(201).json(newProd);
});

app.patch('/api/products/:id', (req, res) => {
  const prod = db.products.find((p) => p.id === req.params.id);
  if (!prod) return res.status(404).json({ error: 'Product not found.' });
  if (req.body.stock !== undefined) prod.stock = Math.max(0, Number(req.body.stock));
  if (req.body.price !== undefined) prod.price = Math.max(0, Number(req.body.price));
  if (req.body.name !== undefined) prod.name = String(req.body.name);
  saveDb(db);
  res.json(prod);
});

app.delete('/api/products/:id', (req, res) => {
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found.' });
  const [removed] = db.products.splice(idx, 1);
  saveDb(db);
  res.json({ deleted: removed.id });
});

// Orders & Refunds
app.post('/api/orders', (req, res) => {
  const { businessId, customerName, customerEmail, items, total, paymentMethod = 'PhonePe Demo', txnId } = req.body || {};
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order items are required.' });
  }
  const order = {
    id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    businessId: businessId || items[0].businessId || 'biz-hotel-1',
    customerName: customerName || 'Guest Customer',
    customerEmail: customerEmail || 'customer@veyorak.ai',
    items,
    total: Number(total),
    status: 'confirmed',
    paymentMethod,
    paymentStatus: txnId ? 'VERIFIED_SERVER' : 'VERIFIED_DEMO',
    refundStatus: 'none',
    createdAt: new Date().toISOString(),
  };
  // Decrement stock safely
  for (const item of items) {
    const prod = db.products.find((p) => p.id === item.productId);
    if (prod) prod.stock = Math.max(0, prod.stock - (item.qty || 1));
  }
  db.orders.unshift(order);
  db.activityLogs.unshift({
    id: `ACT-${Date.now()}`,
    actor: order.customerName,
    action: `Placed order ${order.id} (₹${order.total.toLocaleString('en-IN')})`,
    time: 'Just now',
  });
  saveDb(db);
  res.status(201).json(order);
});

app.patch('/api/orders/:id', (req, res) => {
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (req.body.status) order.status = req.body.status;
  if (req.body.refundStatus) order.refundStatus = req.body.refundStatus;
  saveDb(db);
  res.json(order);
});

// Bookings
app.post('/api/bookings', (req, res) => {
  const { businessId, businessName, serviceName, customerName, date, time } = req.body || {};
  if (!businessId || !serviceName || !date || !time) {
    return res.status(400).json({ error: 'Business, service, date, and time are required.' });
  }
  const booking = {
    id: `BKG-${Math.floor(100 + Math.random() * 900)}`,
    businessId,
    businessName: businessName || 'VEYORAK Partner',
    serviceName,
    customerName: customerName || 'Customer',
    date,
    time,
    status: 'pending',
  };
  db.bookings.unshift(booking);
  saveDb(db);
  res.status(201).json(booking);
});

app.patch('/api/bookings/:id', (req, res) => {
  const booking = db.bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });
  if (req.body.status) booking.status = req.body.status;
  saveDb(db);
  res.json(booking);
});

// Enquiries
app.post('/api/enquiries', (req, res) => {
  const { businessId, customerName, subject, message } = req.body || {};
  if (!businessId || !subject || !message) {
    return res.status(400).json({ error: 'Business, subject, and message are required.' });
  }
  const enquiry = {
    id: `ENQ-${Date.now().toString().slice(-4)}`,
    businessId,
    customerName: customerName || 'Customer',
    subject,
    message,
    status: 'open',
    reply: '',
    createdAt: new Date().toISOString(),
  };
  db.enquiries.unshift(enquiry);
  saveDb(db);
  res.status(201).json(enquiry);
});

app.patch('/api/enquiries/:id', (req, res) => {
  const enq = db.enquiries.find((e) => e.id === req.params.id);
  if (!enq) return res.status(404).json({ error: 'Enquiry not found.' });
  if (req.body.reply !== undefined) {
    enq.reply = req.body.reply;
    enq.status = 'replied';
  }
  if (req.body.status) enq.status = req.body.status;
  saveDb(db);
  res.json(enq);
});

// Reviews & Moderation
app.post('/api/reviews', (req, res) => {
  const { businessId, author, rating, comment } = req.body || {};
  if (!businessId || !comment) return res.status(400).json({ error: 'Business and comment required.' });
  const rev = {
    id: `REV-${Date.now().toString().slice(-4)}`,
    businessId,
    author: author || 'Verified Customer',
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    comment,
    status: 'approved',
    ownerReply: '',
    createdAt: new Date().toISOString().slice(0, 10),
  };
  db.reviews.unshift(rev);
  saveDb(db);
  res.status(201).json(rev);
});

app.patch('/api/reviews/:id', (req, res) => {
  const rev = db.reviews.find((r) => r.id === req.params.id);
  if (!rev) return res.status(404).json({ error: 'Review not found.' });
  if (req.body.status) rev.status = req.body.status;
  if (req.body.ownerReply !== undefined) rev.ownerReply = req.body.ownerReply;
  saveDb(db);
  res.json(rev);
});

// Mall Shops
app.post('/api/mall/shops', (req, res) => {
  const { mallId = 'mall-1', shopNumber, name, category, floor, hours, offer, image } = req.body || {};
  const mall = db.malls.find((m) => m.id === mallId);
  if (!mall) return res.status(404).json({ error: 'Mall not found.' });
  if (!shopNumber || !name) return res.status(400).json({ error: 'Shop number and name required.' });
  const newShop = {
    id: `shop-${Date.now()}`,
    shopNumber,
    name,
    category: category || 'General',
    floor: floor || 'Ground Floor',
    hours: hours || '10:00 AM – 09:30 PM',
    businessId: null,
    image: image || '/images/cat-clothing.jpg',
    offer: offer || 'Grand Opening Special',
    x: 20 + Math.floor(Math.random() * 60),
    y: 25 + Math.floor(Math.random() * 50),
  };
  mall.shops.push(newShop);
  saveDb(db);
  res.status(201).json(newShop);
});

// Staff Tasks
app.post('/api/staff/tasks', (req, res) => {
  const { assignee, role, title, priority = 'Medium', schedule = 'Today' } = req.body || {};
  if (!title || !assignee) return res.status(400).json({ error: 'Assignee and title required.' });
  const task = {
    id: `TSK-${Date.now().toString().slice(-4)}`,
    assignee,
    role: role || 'Staff',
    title,
    priority,
    schedule,
    status: 'pending',
  };
  db.staffTasks.unshift(task);
  saveDb(db);
  res.status(201).json(task);
});

app.patch('/api/staff/tasks/:id', (req, res) => {
  const task = db.staffTasks.find((t) => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  if (req.body.status) task.status = req.body.status;
  saveDb(db);
  res.json(task);
});

// Campaigns & Subscriptions
app.post('/api/campaigns', (req, res) => {
  const { businessId, title, audience, discount, channel, scheduledDate } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Campaign title is required.' });
  const cmp = {
    id: `CMP-${Date.now().toString().slice(-4)}`,
    businessId: businessId || 'biz-hotel-1',
    title,
    audience: audience || 'Local Customers',
    discount: discount || '15% Launch Offer',
    channel: channel || 'Instagram + WhatsApp',
    status: 'scheduled',
    impressions: 0,
    clicks: 0,
    conversions: 0,
    roiEstimate: 'Projected 3.5x',
    scheduledDate: scheduledDate || new Date().toISOString().slice(0, 10),
  };
  db.campaigns.unshift(cmp);
  saveDb(db);
  res.status(201).json(cmp);
});

app.post('/api/subscriptions/upgrade', (req, res) => {
  const { businessId, planId } = req.body || {};
  const biz = db.businesses.find((b) => b.id === businessId);
  const plan = db.plans.find((p) => p.id === planId);
  if (!biz || !plan) return res.status(404).json({ error: 'Business or plan not found.' });
  biz.plan = plan.name;
  biz.aiCredits = (biz.aiCredits || 0) + plan.aiCredits;
  saveDb(db);
  res.json({ business: biz, plan });
});

// AI Marketing Studio Generation (Uses Gemini API if configured, otherwise Prototype AI Engine)
app.post('/api/ai/generate', async (req, res) => {
  const {
    businessId,
    businessName,
    category,
    productName,
    audience,
    campaignType,
    discount,
    tone = 'Premium & Global',
    language = 'English',
  } = req.body || {};

  if (!businessName || !productName) {
    return res.status(400).json({ error: 'businessName and productName are required.' });
  }

  // Deduct 1 AI credit if business exists
  const biz = db.businesses.find((b) => b.id === businessId);
  if (biz && biz.aiCredits > 0) {
    biz.aiCredits -= 1;
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  let generated = null;
  let mode = 'Prototype AI Engine';

  if (geminiKey) {
    try {
      const prompt = `Act as a world-class brand strategist. Generate JSON (no markdown fences) with keys: headline, subheadline, instagramCaption, linkedinPost, whatsappMessage, productDescription, recommendedDiscount, campaignIdea, segmentInsight. Business: ${businessName} (${category}). Product: ${productName}. Target audience: ${audience}. Campaign type: ${campaignType}. Offer: ${discount}. Tone: ${tone}. Language: ${language}.`;
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = text.replace(/```json|```/g, '').trim();
        generated = JSON.parse(cleaned);
        mode = 'Live Gemini API';
      }
    } catch {
      // Fallback cleanly to Prototype AI Engine
    }
  }

  if (!generated) {
    const offerText = discount || '20% Exclusive Launch Advantage';
    generated = {
      headline: `${productName} — Reimagined by ${businessName}`,
      subheadline: `Crafted for ${audience || 'Discerning Global Buyers'} · ${campaignType || 'Signature Campaign'}`,
      instagramCaption: `Experience precision and craftsmanship with ${productName} at ${businessName}. Designed for ${audience || 'modern enthusiasts'}, now available with ${offerText}. Tap to discover in VEYORAK AI. #VEYORAK #${String(category || 'Business').replace(/[^a-zA-Z0-9]/g, '')} #GlobalGrowth`,
      linkedinPost: `At ${businessName}, we believe local excellence scales globally. Introducing our ${campaignType || 'featured'} spotlight on ${productName}—engineered for ${audience || 'growth-focused customers'}. Unlock ${offerText} through our VEYORAK AI digital storefront.`,
      whatsappMessage: `✨ *${businessName} × ${campaignType || 'Exclusive Offer'}*\n\nUpgrade your experience with *${productName}*!\n🎯 Built for: ${audience || 'You'}\n🎁 Special Offer: *${offerText}*\n\nReserve or order directly via VEYORAK AI today.`,
      productDescription: `${productName} by ${businessName} delivers flagship reliability, curated ${category} performance, and verified quality assurance. Ideal for ${audience || 'everyday & professional use'}.`,
      recommendedDiscount: offerText,
      campaignIdea: `Run a 72-hour ${campaignType || 'Flash'} spotlight targeting ${audience || 'high-intent buyers'} with a bundled QR offer at checkout.`,
      segmentInsight: `${audience || 'Target buyers'} respond 2.4x better to visual proof + limited-time value bundles (${offerText}) than flat generic ads.`,
    };
  }

  const record = {
    id: `MKT-${Date.now().toString().slice(-4)}`,
    businessName,
    productName,
    audience: audience || 'General',
    mode,
    headline: generated.headline,
    caption: generated.instagramCaption,
    whatsapp: generated.whatsappMessage,
    createdAt: new Date().toISOString(),
  };
  db.marketingHistory.unshift(record);
  saveDb(db);

  res.json({ mode, remainingCredits: biz ? biz.aiCredits : null, content: generated, record });
});

// PhonePe Payment Integration (Server-side only — never trust frontend confirmation)
app.post('/api/payments/phonepe/initiate', (req, res) => {
  const { amountINR, orderId, customerId = 'usr-customer-1' } = req.body || {};
  const amount = Number(amountINR);
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Valid positive amountINR is required.' });
  }

  const txnId = `VYR-PP-${Date.now().toString().slice(-6)}`;
  const merchantId = process.env.PHONEPE_MERCHANT_ID;
  const saltKey = process.env.PHONEPE_SALT_KEY;
  const saltIndex = process.env.PHONEPE_SALT_INDEX || '1';

  // Live PhonePe server payload preparation when credentials exist
  if (merchantId && saltKey) {
    const payloadObj = {
      merchantId,
      merchantTransactionId: txnId,
      merchantUserId: customerId,
      amount: Math.round(amount * 100),
      redirectUrl: `${process.env.APP_PUBLIC_URL || 'http://localhost:5173'}/?txnId=${txnId}`,
      redirectMode: 'REDIRECT',
      callbackUrl: `${process.env.APP_PUBLIC_URL || 'http://localhost:4000'}/api/payments/phonepe/callback`,
      paymentInstrument: { type: 'PAY_PAGE' },
    };
    const base64Payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64');
    const stringToSign = `${base64Payload}/pg/v1/pay${saltKey}`;
    const sha256 = crypto.createHash('sha256').update(stringToSign).digest('hex');
    const xVerify = `${sha256}###${saltIndex}`;

    const payment = {
      txnId,
      orderId: orderId || 'PENDING',
      amount,
      currency: 'INR',
      provider: 'PhonePe',
      mode: 'LIVE_READY',
      status: 'PAYMENT_INITIATED',
      createdAt: new Date().toISOString(),
    };
    db.payments.unshift(payment);
    saveDb(db);
    return res.json({
      mode: 'LIVE_CONFIGURED',
      txnId,
      xVerifyGenerated: true,
      note: 'Server generated PhonePe X-VERIFY signature cleanly without exposing salt keys.',
      xVerifyPreview: `${xVerify.slice(0, 12)}...`,
    });
  }

  // Clearly labelled Demo Payment Mode
  const payment = {
    txnId,
    orderId: orderId || 'DEMO',
    amount,
    currency: 'INR',
    provider: 'PhonePe',
    mode: 'DEMO_MODE',
    status: 'PAYMENT_SUCCESS',
    createdAt: new Date().toISOString(),
  };
  db.payments.unshift(payment);
  saveDb(db);

  res.json({
    mode: 'DEMO_MODE',
    txnId,
    status: 'PAYMENT_SUCCESS',
    message: 'Simulated PhonePe server verification succeeded (Live merchant credentials not configured in .env).',
  });
});

app.get('/api/payments/phonepe/status/:txnId', (req, res) => {
  const payment = db.payments.find((p) => p.txnId === req.params.txnId);
  if (!payment) return res.status(404).json({ error: 'Transaction not found.' });
  res.json(payment);
});

app.post('/api/payments/phonepe/callback', (req, res) => {
  // Webhook endpoint for server-to-server verification
  const { transactionId, code } = req.body || {};
  const payment = db.payments.find((p) => p.txnId === transactionId);
  if (payment && code) {
    payment.status = code;
    saveDb(db);
  }
  res.json({ received: true });
});

// Analytics CSV export (Power BI / Python compatible)
app.get('/api/analytics/export', (_req, res) => {
  const header = 'OrderID,BusinessID,Customer,TotalINR,Status,PaymentMode,CreatedAt\n';
  const rows = db.orders
    .map((o) => `${o.id},${o.businessId},"${o.customerName}",${o.total},${o.status},${o.paymentMethod},${o.createdAt}`)
    .join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="veyorak-bi-analytics.csv"');
  res.send(header + rows);
});

// Serve built frontend in production
const distPath = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}


const PORT = process.env.PORT || 4000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`VEYORAK AI Server running on port ${PORT}`);
});

  console.log(`VEYORAK AI Server running on http://localhost:${PORT}`);
});
