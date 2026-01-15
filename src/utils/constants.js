import { Utensils, Car, Home, Zap, Smile, Briefcase, Box } from 'lucide-react';

export const CATEGORIES = [
  { id: 'food', label: 'Alimentação', icon: Utensils, color: '#f59e0b' },
  { id: 'transport', label: 'Transporte', icon: Car, color: '#3b82f6' },
  { id: 'home', label: 'Moradia', icon: Home, color: '#8b5cf6' },
  { id: 'bills', label: 'Contas', icon: Zap, color: '#ef4444' },
  { id: 'leisure', label: 'Lazer', icon: Smile, color: '#ec4899' },
  { id: 'work', label: 'Trabalho', icon: Briefcase, color: '#10b981' },
  { id: 'others', label: 'Outros', icon: Box, color: '#94a3b8' },
];

export const getCategory = (id) =>
  CATEGORIES.find((c) => c.id === id) || CATEGORIES[6];
