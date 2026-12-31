import { rateLimit } from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 60 * 1000, // 60 seconds * 1000 milliseconds per second make 1 minute
  limit: 180, // 60 requests per window per IP
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again in a minute.' }
});

export default limiter;
