type ValidationRule = {
  required: boolean;
  default?: string | number;
};

export const validationSchema: Record<string, ValidationRule> = {
  PORT: {
    required: false,
    default: 3000,
  },
  VERIFICATION_CODE_TTL_SECONDS: {
    required: false,
    default: 300,
  },
  REDIS_URL: {
    required: false,
  },
  RESEND_API_KEY: {
    required: false,
  },
  MAIL_FROM: {
    required: false,
  },
};
