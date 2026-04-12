require('dotenv').config({ path: require('path').resolve(__dirname, '.env'), override: true });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;

// Import routes
const authRoutes = require('./routes/auth');
const farmerRoutes = require('./routes/farmer');
const cropRoutes = require('./routes/crops');
const financeRoutes = require('./routes/finance');
const loanRoutes = require('./routes/loans');
const marketRoutes = require('./routes/market');
const aiRoutes = require('./routes/ai');
const timmannaRoutes = require('./routes/timmanna');
const notificationsRoutes = require('./routes/notifications');
const vendorRequestsRoutes = require('./routes/vendorRequests');

// Create Express app
const app = express();

// Port configuration
const PORT = process.env.PORT || 3001;

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174'
]);

if (process.env.CLIENT_URL) {
  process.env.CLIENT_URL
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
    .forEach((o) => allowedOrigins.add(o));
}

// CORS configuration (must be first middleware so errors also include CORS headers)
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests, please try again later.'
  }
});

// Apply rate limiting to all requests
app.use(limiter);

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Database connection
const connectDB = async () => {
  try {
    const mongoUri = (process.env.MONGODB_URI || 'mongodb://localhost:27017/raytamitra')
      .trim()
      .replace(/^['\"]|['\"]$/g, '');

    if (!process.env.MONGODB_URI || !process.env.MONGODB_URI.trim()) {
      console.warn('MONGODB_URI is empty. Falling back to mongodb://localhost:27017/raytamitra');
    }

    if (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://')) {
      throw new Error('Invalid MONGODB_URI scheme. It must start with mongodb:// or mongodb+srv://');
    }

    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Cloudinary configuration
const initializeCloudinary = () => {
  try {
    // Only initialize if all credentials are provided and valid
    if (process.env.CLOUDINARY_CLOUD_NAME && 
        process.env.CLOUDINARY_CLOUD_NAME !== 'Root' &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET
      });
      console.log('Cloudinary configured successfully');
    } else {
      console.log('Cloudinary credentials not provided - skipping initialization');
    }
  } catch (error) {
    console.error('Cloudinary configuration error:', error);
  }
};

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/farmer', farmerRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/timmanna', timmannaRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/disease-logs', require('./routes/diseaseLogs'));
app.use('/api/vendor-requests', vendorRequestsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'RayTamitra API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to RayTamitra API',
    endpoints: {
      auth: '/api/auth',
      farmer: '/api/farmer',
      crops: '/api/crops',
      finance: '/api/finance',
      loans: '/api/loans',
      market: '/api/market',
      ai: '/api/ai',
      health: '/api/health'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);

  // Multer error handling
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  // JWT error handling
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired'
    });
  }

  // MongoDB error handling
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format'
    });
  }

  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      message: 'Duplicate field value entered'
    });
  }

  // Default error
  res.status(500).json({
    success: false,
    message: err.message || 'Server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Initialize Cloudinary
    initializeCloudinary();

    // Start listening
    app.listen(PORT, () => {
      console.log(`🚀 RayTamitra Server running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 MongoDB: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nGracefully shutting down...');
  await mongoose.connection.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nGracefully shutting down...');
  await mongoose.connection.close();
  process.exit(0);
});

// Start the application
startServer();

module.exports = app;