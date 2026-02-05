require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { sendError } = require('./utils/responseHandler');

// Routes
const healthRoutes = require('./routes/healthRoutes');
const scoutRoutes = require('./routes/scoutRoutes');
const serviceRoutes = require('./routes/serviceRoutes');

const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/scout', scoutRoutes);
app.use('/api/v1', serviceRoutes);

// 404 Handler
app.use((req, res) => {
  sendError(res, 'Resource not found', 'NOT_FOUND', 404);
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  sendError(res, err.message || 'Internal Server Error', 'INTERNAL_SERVER_ERROR', 500);
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
