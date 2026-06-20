import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import connectDB from './config/db.js';

// Route imports
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import restaurantRoutes from './routes/restaurant.routes.js';
import riderRoutes from './routes/rider.routes.js';
import customerRoutes from './routes/customer.routes.js';

// ─────────────────────────────────────────────
//  App & HTTP Server Bootstrap
// ─────────────────────────────────────────────
const app = express();
const httpServer = createServer(app);

// ─────────────────────────────────────────────
//  Socket.io Initialization
// ─────────────────────────────────────────────
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000, // 2 min reconnection grace
    skipMiddlewares: true,
  },
});

// Socket.io room & event management
io.on('connection', (socket) => {
  const { userId, role } = socket.handshake.auth as { userId: string; role: string };
  console.log(`🔌 Socket connected: ${socket.id} | User: ${userId} | Role: ${role}`);

  // Automatically join a role-based room
  if (role) socket.join(`role:${role}`);
  if (userId) socket.join(`user:${userId}`);

  // Restaurant owner joins their restaurant room
  socket.on('join:restaurant', (restaurantId: string) => {
    socket.join(`restaurant:${restaurantId}`);
    console.log(`🍽️  Socket ${socket.id} joined restaurant room: ${restaurantId}`);
  });

  // Rider location broadcast
  socket.on('rider:location', (data: { orderId: string; lat: number; lng: number }) => {
    // Broadcast to customer tracking the order
    io.to(`order:${data.orderId}`).emit('rider:location:update', {
      ...data,
      timestamp: new Date().toISOString(),
    });
  });

  // Customer joins their order tracking room
  socket.on('join:order', (orderId: string) => {
    socket.join(`order:${orderId}`);
  });

  // Order status update event (emitted from server internally)
  socket.on('order:status:changed', (data: { orderId: string; status: string; restaurantId: string }) => {
    io.to(`order:${data.orderId}`).emit('order:status:update', data);
    io.to(`restaurant:${data.restaurantId}`).emit('order:status:update', data);
    io.to('role:rider').emit('order:available', data);
  });

  socket.on('disconnect', (reason) => {
    console.log(`⚡ Socket disconnected: ${socket.id} | Reason: ${reason}`);
  });

  socket.on('error', (err) => {
    console.error(`❌ Socket error [${socket.id}]:`, err.message);
  });
});

// Make io accessible to route handlers via app.locals
app.locals.io = io;

// ─────────────────────────────────────────────
//  Global Middleware
// ─────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logger (dev mode)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`📡 ${req.method} ${req.path} — ${new Date().toISOString()}`);
    next();
  });
}

// ─────────────────────────────────────────────
//  API Routes
// ─────────────────────────────────────────────
const API_PREFIX = '/api/v1';

app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/admin`, adminRoutes);
app.use(`${API_PREFIX}/restaurant`, restaurantRoutes);
app.use(`${API_PREFIX}/rider`, riderRoutes);
app.use(`${API_PREFIX}/customer`, customerRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV,
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('💥 Unhandled error:', err);
  res.status(500).json({ success: false, message: err.message || 'Internal server error.' });
});

// ─────────────────────────────────────────────
//  Start Server
// ─────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '5000', 10);

const start = async () => {
  await connectDB();

  httpServer.listen(PORT, () => {
    console.log(`\n🚀 Food Delivery CRM Server running on port ${PORT}`);
    console.log(`   ├── REST API:   http://localhost:${PORT}/api/v1`);
    console.log(`   ├── Socket.io:  ws://localhost:${PORT}`);
    console.log(`   ├── Health:     http://localhost:${PORT}/health`);
    console.log(`   └── Env:        ${process.env.NODE_ENV}\n`);
  });
};

start();

export { io };
