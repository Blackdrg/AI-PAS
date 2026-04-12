// Centralized Customization Configuration
module.exports = {
  // 1. BRANDING & UI
  branding: {
    companyName: "SmartBiz AI",
    tagline: "Intelligent Automation for Modern Businesses",
    logo: "/logo.png",
    favicon: "/favicon.ico",
    colors: {
      primary: "#3B82F6",
      secondary: "#10B981", 
      accent: "#F59E0B",
      danger: "#EF4444",
      dark: "#1F2937"
    },
    theme: "modern"
  },

  // 2. AI FEATURES
  ai: {
    enabled: true,
    provider: "openai",
    models: {
      insights: "gpt-4",
      automation: "gpt-3.5-turbo",
      analysis: "gpt-4"
    },
    features: {
      leadScoring: true,
      anomalyDetection: true,
      predictiveAnalytics: true,
      chatbot: true,
      autoReports: true
    },
    thresholds: {
      anomaly: 0.7,
      leadScore: 0.6,
      confidence: 0.8
    }
  },

  // 3. INTEGRATIONS
  integrations: {
    email: {
      provider: "gmail",
      templates: {
        welcome: "welcome_template",
        alert: "alert_template",
        report: "report_template"
      }
    },
    sms: {
      provider: "twilio",
      enabled: true
    },
    crm: {
      enabled: false,
      provider: "salesforce"
    },
    analytics: {
      google: false,
      mixpanel: false,
      custom: true
    }
  },

  // 4. SECURITY & AUTH
  security: {
    jwt: {
      expiresIn: "7d",
      refreshExpiresIn: "30d"
    },
    rateLimit: {
      auth: { windowMs: 900000, max: 5 },
      api: { windowMs: 60000, max: 100 },
      dashboard: { windowMs: 60000, max: 200 }
    },
    roles: ["user", "admin", "manager", "analyst"],
    permissions: {
      user: ["read:own", "update:own"],
      manager: ["read:team", "update:team", "create:reports"],
      analyst: ["read:all", "analytics:view"],
      admin: ["*"]
    },
    mfa: {
      enabled: false,
      methods: ["totp", "sms"]
    }
  },

  // 5. BUSINESS LOGIC
  business: {
    workflows: {
      leadProcessing: {
        autoAssign: true,
        scoreThreshold: 70,
        followUpDays: [1, 3, 7, 14]
      },
      reporting: {
        autoGenerate: true,
        frequency: "daily",
        recipients: ["admin", "manager"]
      },
      alerts: {
        realTime: true,
        channels: ["email", "sms", "dashboard"],
        priorities: ["low", "medium", "high", "critical"]
      }
    },
    metrics: {
      kpis: ["conversion_rate", "lead_score", "response_time", "revenue"],
      dashboards: ["executive", "sales", "operations", "analytics"],
      retention: "90d"
    }
  },

  // 6. ENVIRONMENT SETTINGS
  environment: {
    development: {
      debug: true,
      mockData: true,
      logLevel: "debug"
    },
    production: {
      debug: false,
      mockData: false,
      logLevel: "error",
      monitoring: true
    },
    ports: {
      backend: 5000,
      frontend: 3000,
      admin: 3001,
      streamlit: 8501
    },
    database: {
      maxConnections: 10,
      timeout: 30000,
      retryAttempts: 3
    }
  }
};