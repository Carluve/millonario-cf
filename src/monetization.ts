// Monetization module for Sabadell Fin-Quest

export interface UserPlan {
  name: 'free' | 'pro' | 'enterprise';
  aiHelpDailyLimit: number;
  dailyQuestionsLimit: number;
  customQuestions: boolean;
  price: number;
  features: string[];
}

export const PLANS: Record<string, UserPlan> = {
  free: {
    name: 'free',
    aiHelpDailyLimit: 3,
    dailyQuestionsLimit: 10,
    customQuestions: false,
    price: 0,
    features: [
      'Quiz básico',
      '3 ayudas IA por día',
      '10 preguntas por día',
      'Educación financiera esencial'
    ]
  },
  pro: {
    name: 'pro',
    aiHelpDailyLimit: 50,
    dailyQuestionsLimit: 100,
    customQuestions: true,
    price: 4.99,
    features: [
      'Quiz ilimitado',
      'IA Help ilimitado',
      'Preguntas personalizadas',
      'Leaderboard',
      'Certificados',
      'Sin publicidad'
    ]
  },
  enterprise: {
    name: 'enterprise',
    aiHelpDailyLimit: 999999,
    dailyQuestionsLimit: 999999,
    customQuestions: true,
    price: 9.99,
    features: [
      'Acceso total ilimitado',
      'Preguntas corporativas',
      'Analytics avanzado',
      'API access',
      'Soporte prioritario',
      'Integración bancaria'
    ]
  }
};

export interface MonetizationContext {
  userId?: string;
  email?: string;
  plan: 'free' | 'pro' | 'enterprise';
  aiHelpUsedToday: number;
  questionsAnsweredToday: number;
  stripeCustomerId?: string;
}

export const checkAiHelpLimit = (context: MonetizationContext): boolean => {
  const plan = PLANS[context.plan];
  return context.aiHelpUsedToday < plan.aiHelpDailyLimit;
};

export const checkQuestionsLimit = (context: MonetizationContext): boolean => {
  const plan = PLANS[context.plan];
  return context.questionsAnsweredToday < plan.dailyQuestionsLimit;
};

export const getUpgradeMessage = (plan: string, lang: string = 'es'): string => {
  const messages = {
    es: {
      free: '¡Has alcanzado tu límite de ayuda IA diaria! Upgrade a Pro para ilimitado.',
      questions: '¡Has alcanzado tu límite de preguntas diarias! Upgrade a Pro.'
    },
    en: {
      free: 'You\'ve reached your daily AI help limit! Upgrade to Pro for unlimited.',
      questions: 'You\'ve reached your daily questions limit! Upgrade to Pro.'
    },
    ca: {
      free: 'Has assolit el límit d\'ajuda IA diària! Upgrade a Pro per il·limitat.',
      questions: 'Has assolit el límit de preguntes diàries! Upgrade a Pro.'
    }
  };

  return messages[lang]?.[plan] || messages.es[plan];
};

export const generateCheckoutLink = (email: string, plan: string, lang: string = 'es'): string => {
  // This would integrate with Stripe Checkout
  // Format: https://checkout.stripe.com/pay/cs_live_xxxxx
  return `https://checkout.stripe.com/pay/cs_test_${btoa(`${email}:${plan}:${lang}`)}`;
};

export const getPriceDisplay = (plan: string, lang: string = 'es'): string => {
  const plans = PLANS[plan];
  if (plans.price === 0) {
    return lang === 'es' ? 'Gratis' : 'Free';
  }
  return `$${plans.price.toFixed(2)}/mes`;
};
