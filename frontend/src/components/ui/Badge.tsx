import React from 'react';
import { FindingType, ConfidenceLevel, InvestigationStatus } from '../../types';
import { getFindingColor, getFindingLabel, getFindingIcon, getConfidenceColor } from '../../utils/findings';

export interface FindingBadgeProps {
  finding: FindingType | string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export const FindingBadge: React.FC<FindingBadgeProps> = ({
  finding,
  size = 'md',
  showIcon = true,
  className = '',
}) => {
  const color = getFindingColor(finding);
  const label = getFindingLabel(finding);
  const Icon = getFindingIcon(finding);

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
  }[size];

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16,
  }[size];

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border ${color.bgClass} ${color.textClass} ${color.borderClass} ${sizeClasses} ${className}`}
    >
      {showIcon && <Icon size={iconSizes} className="shrink-0" />}
      <span>{label}</span>
    </span>
  );
};

export interface ConfidenceBadgeProps {
  confidence: ConfidenceLevel | string;
  size?: 'sm' | 'md';
  className?: string;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({
  confidence,
  size = 'md',
  className = '',
}) => {
  const conf = getConfidenceColor(confidence);
  const sizeClasses = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded border ${conf.badgeClass} ${sizeClasses} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${conf.barClass}`} />
      <span>{confidence} Confidence</span>
    </span>
  );
};

export interface StatusBadgeProps {
  status: InvestigationStatus | string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  let badgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
  let pulse = false;

  switch (status) {
    case 'COMPLETED':
      badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      break;
    case 'PROCESSING':
      badgeColor = 'bg-brand-blue-light text-brand-blue border-brand-blue/30';
      pulse = true;
      break;
    case 'PENDING':
      badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
      pulse = true;
      break;
    case 'FAILED':
      badgeColor = 'bg-rose-50 text-rose-700 border-rose-200';
      break;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${badgeColor} ${className}`}
    >
      {pulse && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
      <span>{status}</span>
    </span>
  );
};
