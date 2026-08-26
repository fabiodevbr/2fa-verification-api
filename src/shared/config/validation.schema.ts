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
  VERIFICATION_CODES_TABLE_NAME: {
    required: true,
  },
  GMAIL_USER: {
    required: true,
  },
  GMAIL_APP_PASSWORD: {
    required: true,
  },
  GMAIL_SECRET_ID: {
    required: false,
  },
  MAIL_FROM: {
    required: false,
  },
};
