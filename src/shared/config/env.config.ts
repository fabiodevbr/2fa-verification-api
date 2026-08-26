export const envConfig = () => ({
  app: {
    port: Number(process.env.PORT ?? 3000),
  },
  verification: {
    defaultPurpose: process.env.VERIFICATION_DEFAULT_PURPOSE ?? 'login',
    ttlInSeconds: Number(process.env.VERIFICATION_CODE_TTL_SECONDS ?? 300),
  },
  mail: {
    from: process.env.MAIL_FROM,
    resendApiKey: process.env.RESEND_API_KEY,
  },
  redis: {
    url: process.env.REDIS_URL,
  },
});
