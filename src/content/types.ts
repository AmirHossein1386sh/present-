import type { ReactNode } from 'react';

export type Section = { id: string; label: string; short: string };

export type SlideDef = {
  id: string;
  section: string;
  nav: string;
  render: () => ReactNode;
};

export const SECTIONS: Section[] = [
  { id: 'opening', label: '۰۱ · آغاز', short: 'آغاز' },
  { id: 'problem', label: '۰۲ · مسئله پژوهش', short: 'مسئله' },
  { id: 'models', label: '۰۳ · مدل‌های موجود', short: 'مدل‌ها' },
  { id: 'scenario', label: '۰۴ · سناریوی شبکه', short: 'سناریو' },
  { id: 'gnn', label: '۰۵ · مبانی GNN', short: 'GNN' },
  { id: 'twin', label: '۰۶ · معماری TwinNet', short: 'معماری' },
  { id: 'mp', label: '۰۷ · پیام‌رسانی', short: 'پیام‌رسانی' },
  { id: 'proto', label: '۰۸ · پیاده‌سازی', short: 'پیاده‌سازی' },
  { id: 'eval', label: '۰۹ · ارزیابی', short: 'ارزیابی' },
  { id: 'sla', label: '۱۰ · بهینه‌سازی SLA', short: 'SLA' },
  { id: 'use', label: '۱۱ · کاربردها', short: 'کاربردها' },
  { id: 'close', label: '۱۲ · جمع‌بندی', short: 'جمع‌بندی' },
];

export const sectionLabel = (id: string) => SECTIONS.find((s) => s.id === id)?.label ?? '';
