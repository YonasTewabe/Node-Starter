# Node.js Starter Template

A production-ready Node.js starter template with Express.js, MongoDB, Redis, and comprehensive features for building scalable REST APIs.

## 🚀 Features

### Core Features
- **Authentication & Authorization** - JWT-based authentication with refresh tokens
- **File Management** - File upload, download, and management with image compression
- **Background Job Processing** - BullMQ integration for async task processing
- **Caching** - Redis-based caching with automatic invalidation
- **Base CRUD Service/Controller** - Reusable base classes for rapid resource development
- **Event-Driven Architecture** - Event emitter system for decoupled components
- **Email Service** - Nodemailer integration for sending emails

### Security Features
- **Rate Limiting** - Brute force protection with multiple rate limiters
- **Input Validation** - Joi schema validation for all inputs
- **XSS Protection** - Express XSS sanitizer
- **MongoDB Injection Protection** - Express Mongo Sanitize
- **Helmet.js** - Security headers
- **CORS** - Configurable CORS policies
- **Password Hashing** - bcryptjs for secure password storage

### Developer Experience
- **Structured Logging** - Winston logger with file rotation
- **Error Handling** - Centralized error handling middleware
- **Code Quality** - ESLint + Prettier configuration
- **Git Hooks** - Husky for pre-commit hooks
- **Type Safety** - Joi validation schemas
- **Modular Architecture** - Clean separation of concerns

## 📦 Tech Stack

### Core Dependencies
- **Express.js** (v5.2.1) - Web framework
- **MongoDB** (Mongoose v9.0.2) - Database
- **Redis** (ioredis) - Caching & job queue
- **BullMQ** - Background job processing
- **JWT** (jsonwebtoken v9.0.3) - Authentication
- **Passport.js** - Authentication middleware
- **Sharp** (v0.34.5) - Image processing

### Security & Validation
- **bcryptjs** (v3.0.3) - Password hashing
- **Joi** (v18.0.2) - Schema validation
- **express-xss-sanitizer** - XSS protection
- **express-mongo-sanitize** - NoSQL injection protection
- **helmet** (v8.1.0) - Security headers
- **rate-limiter-flexible** (v9.0.1) - Rate limiting

### Utilities
- **Winston** (v3.19.0) - Logging
- **Morgan** (v1.10.1) - HTTP request logging
- **Multer** (v2.0.2) - File upload handling
- **Nodemailer** (v7.0.12) - Email service
- **Day.js** (v1.11.19) - Date manipulation

## 🛠️ Installation

### Prerequisites
- Node.js (v20+)
- MongoDB
- Redis

### Setup

1. **Clone the repository**
   ```
   git clone <repository-url>
   cd node-starter
   ```

2. **Install dependencies**
   ```
   npm install
   ```

3. **Create environment file**

4. **Configure environment variables** (see Environment Variables section)

5. **Start the application**
   ```
   npm start
   ```

## 🔧 Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_CONNECTION=mongodb://localhost:27017/your-database

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_ACCESS_EXPIRATION_MINUTES=30
JWT_REFRESH_EXPIRATION_DAYS=7

# Rate Limiting
MAX_ATTEMPTS_PER_DAY=100
MAX_ATTEMPTS_PER_EMAIL=5
MAX_ATTEMPTS_BY_IP_USERNAME=5

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Email (for Nodemailer)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

## 📡 API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login user
- `POST /auth/refresh-token` - Refresh access token

### File Management
- `POST /upload-file` - Upload a file (requires auth)
- `GET /files` - Get all uploaded files (requires auth)
- `GET /file/:filename` - Download a file (requires auth)
- `DELETE /file/:filename` - Delete a file (requires auth)

## 🎯 Key Features Explained

### 1. Authentication & Authorization

**JWT-based Authentication**
- Access tokens (short-lived, 30 minutes default)
- Refresh tokens (long-lived, 7 days default)
- Token blacklisting support
- Passport.js JWT strategy

**Password Security**
- bcryptjs hashing (10 rounds)
- Strong password validation
- Password strength requirements

**Rate Limiting**
- Multiple rate limiters for brute force protection:
  - Per IP address
  - Per email address
  - Combined IP + email
  - Daily attempt limits

### 2. Base CRUD Service & Controller

**BaseService** (`src/services/base.service.js`)
- Reusable CRUD operations for any Mongoose model
- Built-in caching with automatic invalidation
- Configurable options (cache TTL, lean queries)
- Methods: `create`, `findAll`, `findById`, `updateById`, `deleteById`, `findOne`, `count`

**BaseController** (`src/controller/base.controller.js`)
- Standardized controller methods
- Consistent response formatting
- Automatic 404 handling
- Query parameter support (sort, limit, skip)

**Usage Example:**
```javascript
// Create a new resource service
const { Post } = require('../models');
const BaseService = require('./base.service');
const postService = new BaseService(Post, 'post', {
  enableCache: true,
  useLean: true,
});

// Create a new resource controller
const BaseController = require('./base.controller');
const postController = new BaseController(postService, 'Post');
```

### 3. Caching System

**Redis-based Caching**
- Automatic cache invalidation on create/update/delete
- Configurable TTL per resource type
- Pattern-based cache clearing
- Cache manager utilities

**Cache Manager** (`src/utils/cacheManager.js`)
- `invalidateById()` - Clear specific resource cache
- `invalidateList()` - Clear resource list cache
- `invalidateResource()` - Clear all related caches

**Cache TTL Constants:**
- `LIST`: 5 minutes (default for resource lists)
- `DETAIL`: 10 minutes (default for resource details)
- `USER`: 30 minutes (user data)

### 4. Background Job Processing

**BullMQ Integration**
- Redis-based job queue
- Automatic retry with exponential backoff
- Job concurrency control
- Rate limiting per queue

**File Compression Worker**
- Automatic image compression on upload
- Lossless compression for PNG, WebP, AVIF
- JPEG quality optimization
- Background processing (non-blocking)

**Queue Configuration:**
- Max 3 retry attempts
- Exponential backoff (2s, 4s, 8s)
- Concurrency: 5 jobs simultaneously
- Rate limit: 10 jobs per second

### 5. File Management

**File Upload**
- Multer integration
- Automatic directory creation
- File validation
- Background compression for images

**File Operations**
- Upload files
- List all files
- Download files (streaming)
- Delete files
- Get file metadata

**Image Processing**
- Sharp integration for compression
- Lossless compression support
- Automatic resizing (max 1920x1080)
- Format support: JPEG, PNG, WebP, AVIF, TIFF

### 6. Event-Driven Architecture

**Event Emitter System**
- Custom EventEmitter instance
- Subscriber pattern
- Decoupled component communication

**Example: User Signup Event**
```javascript
// Emit event
EventEmitter.emit('user:signUp', user);

// Subscribe to event
EventEmitter.on('user:signUp', async (user) => {
  // Send welcome email
});
```

### 7. Security Features

**Input Validation**
- Joi schema validation
- Request body, params, query validation
- Custom validation rules

**XSS Protection**
- Express XSS sanitizer
- Automatic input sanitization

**MongoDB Injection Protection**
- Express Mongo Sanitize
- Prevents NoSQL injection attacks

**Security Headers**
- Helmet.js integration
- Content Security Policy (CSP)
- XSS protection headers
- Frame options

**CORS Configuration**
- Environment-based CORS policies
- Production: restricted origins
- Development: open CORS

### 8. Error Handling

**Centralized Error Handling**
- Custom ApiError class
- Error converter middleware
- Global error handler
- Consistent error response format

**Error Response Format:**
```json
{
  "success": false,
  "message": "Error message",
  "errors": [] // Optional additional error details
}
```

### 9. Logging

**Winston Logger**
- File-based logging (access.log, error.log)
- Console logging
- Log levels: error, warn, info, debug
- Automatic log rotation

**HTTP Request Logging**
- Morgan integration
- Separate success and error handlers
- Request/response logging

### 10. Response Formatting

**Standardized API Responses**
- Consistent response structure
- Success/error formatting
- Pagination support
- Response formatter utility

**Response Format:**
```json
{
  "success": true,
  "message": "Optional message",
  "data": {},
  "count": 10 // For arrays
}
```

### 11. Validation

**Joi Schema Validation**
- Environment variable validation
- Request validation middleware
- Custom validation rules
- Type checking

**Validation Middleware**
- Automatic validation before route handlers
- Detailed error messages
- Multiple validation sources (body, params, query)

### 12. Route Generator

**Automatic Route Generation**
- Generate standard REST CRUD routes
- Configurable authentication
- Automatic validation integration
- Custom middleware support

## 💻 Usage Examples

### Creating a New Resource

1. **Create Model** (`src/models/post.model.js`)
   ```javascript
   const mongoose = require('mongoose');
   
   const postSchema = new mongoose.Schema({
     title: { type: String, required: true },
     content: { type: String, required: true },
   });
   
   module.exports = mongoose.model('Post', postSchema);
   ```

2. **Create Service** (`src/services/post.service.js`)
   ```javascript
   const { Post } = require('../models');
   const BaseService = require('./base.service');
   const cache = require('../utils/cache');
   
   const postService = new BaseService(Post, 'post', {
     enableCache: true,
     listCacheTTL: cache.CACHE_TTL.LIST,
     detailCacheTTL: cache.CACHE_TTL.DETAIL,
   });
   
   module.exports = { service: postService };
   ```

3. **Create Controller** (`src/controller/post.controller.js`)
   ```javascript
   const BaseController = require('./base.controller');
   const { postService } = require('../services');
   
   const postController = new BaseController(postService.service, 'Post');
   
   module.exports = postController;
   ```

4. **Create Routes** (`src/routes/post.route.js`)
   ```javascript
   const express = require('express');
   const router = express.Router();
   const { postController } = require('../controller');
   const auth = require('../middleware/auth');
   
   router.get('/posts', auth, postController.getAll);
   router.get('/post/:id', auth, postController.getOne);
   router.post('/post', auth, postController.create);
   router.patch('/post/:id', auth, postController.update);
   router.delete('/post/:id', auth, postController.delete);
   
   module.exports = router;
   ```

5. **Register Routes** (`src/loaders/express.js`)
   ```javascript
   const postRouter = require('../routes/post.route');
   // ...
   app.use(postRouter);
   ```

## 🧪 Development

### Available Scripts

- `npm start` - Start development server with nodemon
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors automatically
- `npm run format` - Format code with Prettier

### Code Quality

- **ESLint** - Code linting with security plugin
- **Prettier** - Code formatting
- **Husky** - Git hooks for pre-commit checks
- **Lint-staged** - Run linters on staged files

## 📝 Best Practices

### Service Layer
- Business logic in services
- Database operations in services
- Cache management in services

### Controller Layer
- Request/response handling only
- Use ResponseFormatter for consistent responses
- Minimal business logic

### Error Handling
- Use ApiError for application errors
- Wrap async functions with catchAsync
- Let error middleware handle responses

### Caching
- Cache read operations
- Invalidate on write operations
- Use appropriate TTL values

### Validation
- Validate all inputs
- Use Joi schemas
- Validate environment variables

## 🔒 Security Considerations

1. **Never commit `.env` file**
2. **Use strong JWT secrets**
3. **Enable rate limiting in production**
4. **Configure CORS properly**
5. **Keep dependencies updated**
6. **Use HTTPS in production**
7. **Validate and sanitize all inputs**

## 📚 Additional Resources

### Documentation
- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [BullMQ Documentation](https://docs.bullmq.io/)
- [Joi Validation](https://joi.dev/)

### Key Concepts
- **MVC Architecture** - Model-View-Controller pattern
- **Service Layer Pattern** - Business logic separation
- **Repository Pattern** - Data access abstraction
- **Event-Driven Architecture** - Decoupled components
- **Queue-Based Processing** - Async task handling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

Built with modern Node.js best practices and production-ready patterns.

---

**Happy Coding! 🚀**

