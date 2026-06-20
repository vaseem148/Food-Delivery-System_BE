"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.getMe = exports.login = exports.register = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_model_js_1 = require("../models/User.model.js");
const signToken = (id, email, role, name) => {
    return jsonwebtoken_1.default.sign({ id, email, role, name }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};
/**
 * POST /api/v1/auth/register
 */
const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password) {
            res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
            return;
        }
        const existingUser = await User_model_js_1.User.findOne({ email });
        if (existingUser) {
            res.status(409).json({ success: false, message: 'Email already in use.' });
            return;
        }
        // Prevent direct admin registration via API — admin must be created via DB seed
        const allowedRoles = ['customer', 'restaurant_owner', 'rider'];
        const userRole = role && allowedRoles.includes(role) ? role : 'customer';
        const user = await User_model_js_1.User.create({ name, email, password, role: userRole });
        const token = signToken(user.id, user.email, user.role, user.name);
        res.status(201).json({
            success: true,
            message: 'Registration successful.',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
            },
        });
    }
    catch (error) {
        console.error('[AUTH] Register error:', error);
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.register = register;
/**
 * POST /api/v1/auth/login
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({ success: false, message: 'Email and password are required.' });
            return;
        }
        const user = await User_model_js_1.User.findOne({ email }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            res.status(401).json({ success: false, message: 'Invalid email or password.' });
            return;
        }
        if (!user.isActive) {
            res.status(403).json({ success: false, message: 'Account is deactivated. Contact support.' });
            return;
        }
        user.lastLogin = new Date();
        await user.save({ validateBeforeSave: false });
        const token = signToken(user.id, user.email, user.role, user.name);
        res.status(200).json({
            success: true,
            message: 'Login successful.',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                lastLogin: user.lastLogin,
            },
        });
    }
    catch (error) {
        console.error('[AUTH] Login error:', error);
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.login = login;
/**
 * GET /api/v1/auth/me
 */
const getMe = async (req, res) => {
    try {
        const user = await User_model_js_1.User.findById(req.user?.id);
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found.' });
            return;
        }
        res.status(200).json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                phone: user.phone,
                isActive: user.isActive,
                lastLogin: user.lastLogin,
                createdAt: user.createdAt,
            },
        });
    }
    catch (error) {
        console.error('[AUTH] GetMe error:', error);
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getMe = getMe;
/**
 * POST /api/v1/auth/logout (stateless — handled client-side, but acknowledged here)
 */
const logout = (_req, res) => {
    res.status(200).json({ success: true, message: 'Logged out successfully.' });
};
exports.logout = logout;
//# sourceMappingURL=auth.controller.js.map