import rateLimit from 'express-rate-limit';

export const signupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 login/register requests per window
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

export const commentLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // limit each IP to 10 comments per minute
  message: {
    success: false,
    message: 'Too many comments submitted. Please pace yourself.'
  },
  standardHeaders: true,
  legacyHeaders: false
});
