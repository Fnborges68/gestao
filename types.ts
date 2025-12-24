
export type View = 'dashboard' | 'students' | 'academic' | 'finance' | 'inventory' | 'chat' | 'staff';

export type Role = 'diretor' | 'financeiro' | 'professor' | 'comprador' | 'auxiliar';

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  password?: string;
  avatar?: string;
  phone?: string;
  document?: string;
  admissionDate?: string;
  status: 'active' | 'inactive';
}

export interface SchoolInfo {
  name: string;
  slogan: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
}

export interface Student {
  id: string;
  name: string;
  enrollment: string;
  class: string;
  parentName: string;
  whatsapp: string;
  status: 'active' | 'inactive';
  tuitionStatus: 'paid' | 'late';
  tuitionAmount: number;
  dueDate: string;
  birthDate: string;
  grades: Record<string, number>;
  observations?: string;
}

export interface FinancialInsight {
  status: 'profit' | 'loss';
  marginPercentage: number;
  summary: string;
  suggestions: {
    title: string;
    description: string;
    impact: 'Alto' | 'Médio' | 'Baixo';
  }[];
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  status: 'confirmed' | 'pending';
  invoiceNumber?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  unitPrice: number;
}

export interface Message {
  id: string;
  sender: 'school' | 'parent';
  text: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  parentName: string;
  studentName: string;
  lastMessage: string;
  unread: boolean;
  messages: Message[];
}

export interface GeneratedExam {
  title: string;
  subject: string;
  questions: {
    question: string;
    options: string[];
    correctAnswer: number;
  }[];
}

export interface ExamCorrectionResult {
  score: number;
  pedagogicalObservation: string;
}

export interface PedagogicalProfile {
  studentId: string;
  strengths: string[];
  weaknesses: string[];
  lastEvaluation: string;
}
