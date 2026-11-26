import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  AlertOctagon,
  MessageSquareQuote,
  LucideIcon,
} from 'lucide-react';
import { FindingType, ConfidenceLevel } from '../types';

export function getFindingLabel(finding: FindingType | string): string {
  switch (finding) {
    case 'SUPPORTED':
      return 'Supported';
    case 'PARTIALLY_SUPPORTED':
      return 'Partially Supported';
    case 'CONTRADICTED':
      return 'Contradicted';
    case 'MISLEADING':
      return 'Misleading';
    case 'UNVERIFIED':
      return 'Unverified';
    case 'OPINION_OR_UNVERIFIABLE':
      return 'Opinion / Unverifiable';
    default:
      return finding || 'Unverified';
  }
}

export function getFindingColor(finding: FindingType | string): {
  badgeClass: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  hex: string;
} {
  switch (finding) {
    case 'SUPPORTED':
      return {
        badgeClass: 'finding-badge-supported',
        textClass: 'text-finding-supported',
        bgClass: 'bg-finding-supported-bg',
        borderClass: 'border-finding-supported/30',
        hex: '#16A34A',
      };
    case 'PARTIALLY_SUPPORTED':
      return {
        badgeClass: 'finding-badge-partial',
        textClass: 'text-finding-partial',
        bgClass: 'bg-finding-partial-bg',
        borderClass: 'border-finding-partial/30',
        hex: '#D97706',
      };
    case 'CONTRADICTED':
      return {
        badgeClass: 'finding-badge-contradicted',
        textClass: 'text-finding-contradicted',
        bgClass: 'bg-finding-contradicted-bg',
        borderClass: 'border-finding-contradicted/30',
        hex: '#DC2626',
      };
    case 'MISLEADING':
      return {
        badgeClass: 'finding-badge-misleading',
        textClass: 'text-finding-misleading',
        bgClass: 'bg-finding-misleading-bg',
        borderClass: 'border-finding-misleading/30',
        hex: '#B45309',
      };
    case 'OPINION_OR_UNVERIFIABLE':
      return {
        badgeClass: 'finding-badge-opinion',
        textClass: 'text-finding-opinion',
        bgClass: 'bg-finding-opinion-bg',
        borderClass: 'border-finding-opinion/30',
        hex: '#7C3AED',
      };
    case 'UNVERIFIED':
    default:
      return {
        badgeClass: 'finding-badge-unverified',
        textClass: 'text-finding-unverified',
        bgClass: 'bg-finding-unverified-bg',
        borderClass: 'border-finding-unverified/30',
        hex: '#6B7280',
      };
  }
}

export function getFindingIcon(finding: FindingType | string): LucideIcon {
  switch (finding) {
    case 'SUPPORTED':
      return CheckCircle2;
    case 'PARTIALLY_SUPPORTED':
      return AlertTriangle;
    case 'CONTRADICTED':
      return XCircle;
    case 'MISLEADING':
      return AlertOctagon;
    case 'OPINION_OR_UNVERIFIABLE':
      return MessageSquareQuote;
    case 'UNVERIFIED':
    default:
      return HelpCircle;
  }
}

export function getConfidenceColor(confidence: ConfidenceLevel | string): {
  badgeClass: string;
  textClass: string;
  barClass: string;
  percentage: number;
} {
  switch (confidence) {
    case 'HIGH':
      return {
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        textClass: 'text-emerald-700',
        barClass: 'bg-emerald-600',
        percentage: 90,
      };
    case 'MEDIUM':
      return {
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        textClass: 'text-amber-700',
        barClass: 'bg-amber-500',
        percentage: 65,
      };
    case 'LOW':
    default:
      return {
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
        textClass: 'text-slate-600',
        barClass: 'bg-slate-400',
        percentage: 35,
      };
  }
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return 'Recent';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function truncateText(text: string, maxLength: number = 100): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}
