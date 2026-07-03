export interface Theme {
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  text: string;
  fontFamily: string;
}

export interface CtaButton {
  text: string;
  link: string;
}

export interface FeatureItem {
  title: string;
  description: string;
  icon?: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface GridItem {
  title: string;
  subtitle?: string;
  price?: string;
  badge?: string;
  image?: string;
  description?: string;
}

export interface PricingTier {
  name: string;
  price: string;
  period?: string;
  features: string[];
  ctaText: string;
  popular?: boolean;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  avatar?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio?: string;
  image?: string;
}

export interface Section {
  type: 'hero' | 'features' | 'stats' | 'grid' | 'pricing' | 'testimonials' | 'faq' | 'team' | 'contact' | 'newsletter' | 'footer';
  title?: string;
  subtitle?: string;
  badge?: string;
  primaryCta?: CtaButton;
  secondaryCta?: CtaButton;
  image?: string;
  items?: any[]; // Dynamic list containing FeatureItem[], StatItem[], GridItem[], etc.
}

export interface Page {
  id: string;
  name: string;
  path: string;
  icon: string;
  sections: Section[];
}

export interface CodeFile {
  path: string;
  content: string;
}

export interface Website {
  siteName: string;
  description: string;
  theme: Theme;
  pages: Page[];
  codeFiles: CodeFile[];
}
