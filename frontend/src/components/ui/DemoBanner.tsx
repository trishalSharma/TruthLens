import React from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface DemoBannerProps {
  className?: string;
  showLink?: boolean;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ className = '', showLink = true }) => {
  return (
    <div
      className={`bg-amber-500/10 border border-amber-500/30 text-amber-900 rounded-xl px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
          <AlertCircle size={18} />
        </div>
        <div>
          <span className="font-bold text-xs uppercase tracking-wider text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded mr-2">
            SIMULATED DEMONSTRATION
          </span>
          <span className="text-xs text-amber-900 font-medium">
            This investigation is pre-calculated sample data for evaluation purposes. Not a live web search.
          </span>
        </div>
      </div>
      {showLink && (
        <Link
          to="/app/investigate"
          className="text-xs font-semibold text-amber-900 hover:text-amber-950 inline-flex items-center gap-1 shrink-0 underline decoration-amber-500/50 hover:decoration-amber-950"
        >
          <span>Run Live Scan</span>
          <ArrowRight size={13} />
        </Link>
      )}
    </div>
  );
};
