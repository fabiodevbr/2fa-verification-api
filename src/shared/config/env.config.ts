export const envConfig = () => ({
  app: {
    port: Number(process.env.PORT ?? 3000),
  },
  verification: {
    defaultPurpose: process.env.VERIFICATION_DEFAULT_PURPOSE ?? 'login',
    ttlInSeconds: Number(process.env.VERIFICATION_CODE_TTL_SECONDS ?? 300),
    codesTableName: process.env.VERIFICATION_CODES_TABLE_NAME,
  },
  mail: {
    from: process.env.MAIL_FROM,
    gmailUser: process.env.GMAIL_USER,
    gmailAppPassword: process.env.GMAIL_APP_PASSWORD,
    gmailSecretId: process.env.GMAIL_SECRET_ID,
  },
});
