import React from 'react';
import { Calendar, ExternalLink, Clock } from 'lucide-react';
import { TimelineEvent } from '../../types';
import { Card } from '../../components/ui/Card';

export interface TimelineViewProps {
  events: TimelineEvent[];
  className?: string;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ events, className = '' }) => {
  if (!events || events.length === 0) {
    return (
      <div className="text-center p-8 text-sm text-text-secondary bg-surface rounded-xl border border-border">
        No chronological events recorded for this investigation.
      </div>
    );
  }

  // Sort events chronologically if valid dates exist
  const sortedEvents = [...events].sort((a, b) => {
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  return (
    <div className={`relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-2.5 sm:before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-border ${className}`}>
      {sortedEvents.map((event, idx) => (
        <div key={event.id || idx} className="relative group">
          {/* Timeline node circle */}
          <div className="absolute -left-6 sm:-left-8 top-1.5 w-5 h-5 rounded-full bg-surface border-2 border-brand-blue flex items-center justify-center group-hover:scale-110 transition-transform">
            <div className="w-2 h-2 rounded-full bg-brand-blue" />
          </div>

          <Card className="p-4 hover:shadow-card-hover transition-all">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue bg-brand-blue-light px-2.5 py-0.5 rounded-full">
                <Calendar size={12} />
                {event.date}
                {event.time && (
                  <span className="flex items-center gap-0.5 text-text-tertiary font-normal">
                    <Clock size={11} /> {event.time}
                  </span>
                )}
              </span>

              {event.source_url && (
                <a
                  href={event.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-text-secondary hover:text-brand-blue inline-flex items-center gap-1"
                >
                  <span className="truncate max-w-[150px]">{event.source_title || 'Citation'}</span>
                  <ExternalLink size={11} />
                </a>
              )}
            </div>

            <h4 className="text-sm font-semibold text-text-primary mb-1">{event.title}</h4>
            <p className="text-xs text-text-secondary leading-relaxed">{event.description}</p>
          </Card>
        </div>
      ))}
    </div>
  );
};
