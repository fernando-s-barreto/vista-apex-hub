export type KbCategory =
  | "Tecnologia da Informação"
  | "Recursos Humanos"
  | "Marketing"
  | "Compras"
  | "Infraestrutura"
  | "Administrativo";

export interface KbArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: KbCategory;
  author: string;
  publishedAt: string;
  updatedAt: string;
  views: number;
  keywords: string[];
  content: string;
}

export interface KbTutorial {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: KbCategory;
  duration: string;
  views: number;
  steps: string[];
  attachments: { name: string; size: string }[];
}

export interface KbFaq {
  id: string;
  category: KbCategory;
  question: string;
  answer: string;
}

export interface KbSuggestion {
  name: string;
  email: string;
  subject: string;
  description: string;
  createdAt: string;
}