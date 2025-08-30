/**
 * Mini App Configuration
 * Shared configuration between bot and webapp
 */

const config = {
  // Database Configuration (matching your bot)
  database: {
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '',
    name: 'askly',
  },
  
  // App Configuration
  isDevelopment: process.env.NODE_ENV === 'development',
  
  // Bot Token (replace with your actual token for production)
  // You can get this from your bot's .env file
  botToken: '7398743779:AAHroI6DTZfqlp9QeOfxjI4WCvVhJ6nTCD0',
  
  // Server Configuration
  port: 3000,
  
  // Limits (matching your bot config)
  limits: {
    maxQuestionLength: 1000,
    maxAnswerLength: 2000,
    maxReplyLength: 1000,
    maxDisplayNameLength: 50,
  },
};

module.exports = config;
