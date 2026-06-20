"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const db_js_1 = __importDefault(require("./config/db.js"));
// Route imports
const auth_routes_js_1 = __importDefault(require("./routes/auth.routes.js"));
const admin_routes_js_1 = __importDefault(require("./routes/admin.routes.js"));
const restaurant_routes_js_1 = __importDefault(require("./routes/restaurant.routes.js"));
const rider_routes_js_1 = __importDefault(require("./routes/rider.routes.js"));
const customer_routes_js_1 = __importDefault(require("./routes/customer.routes.js"));
// ─────────────────────────────────────────────
//  App & HTTP Server Bootstrap
// ─────────────────────────────────────────────
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
// ─────────────────────────────────────────────
//  Socket.io Initialization
// ─────────────────────────────────────────────
const io = new socket_io_1.Server(httpServer, {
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
exports.io = io;
// Socket.io room & event management
io.on('connection', (socket) => {
    const { userId, role } = socket.handshake.auth;
    console.log(`🔌 Socket connected: ${socket.id} | User: ${userId} | Role: ${role}`);
    // Automatically join a role-based room
    if (role)
        socket.join(`role:${role}`);
    if (userId)
        socket.join(`user:${userId}`);
    // Restaurant owner joins their restaurant room
    socket.on('join:restaurant', (restaurantId) => {
        socket.join(`restaurant:${restaurantId}`);
        console.log(`🍽️  Socket ${socket.id} joined restaurant room: ${restaurantId}`);
    });
    // Rider location broadcast
    socket.on('rider:location', (data) => {
        // Broadcast to customer tracking the order
        io.to(`order:${data.orderId}`).emit('rider:location:update', {
            ...data,
            timestamp: new Date().toISOString(),
        });
    });
    // Customer joins their order tracking room
    socket.on('join:order', (orderId) => {
        socket.join(`order:${orderId}`);
    });
    // Order status update event (emitted from server internally)
    socket.on('order:status:changed', (data) => {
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
app.use((0, cors_1.default)({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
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
app.use(`${API_PREFIX}/auth`, auth_routes_js_1.default);
app.use(`${API_PREFIX}/admin`, admin_routes_js_1.default);
app.use(`${API_PREFIX}/restaurant`, restaurant_routes_js_1.default);
app.use(`${API_PREFIX}/rider`, rider_routes_js_1.default);
app.use(`${API_PREFIX}/customer`, customer_routes_js_1.default);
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
app.use((err, _req, res, _next) => {
    console.error('💥 Unhandled error:', err);
    res.status(500).json({ success: false, message: err.message || 'Internal server error.' });
});
// ─────────────────────────────────────────────
//  Start Server
// ─────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '5000', 10);
const start = async () => {
    await (0, db_js_1.default)();
    httpServer.listen(PORT, () => {
        console.log(`\n🚀 Food Delivery CRM Server running on port ${PORT}`);
        console.log(`   ├── REST API:   http://localhost:${PORT}/api/v1`);
        console.log(`   ├── Socket.io:  ws://localhost:${PORT}`);
        console.log(`   ├── Health:     http://localhost:${PORT}/health`);
        console.log(`   └── Env:        ${process.env.NODE_ENV}\n`);
    });
};
start();
//# sourceMappingURL=server.js.map