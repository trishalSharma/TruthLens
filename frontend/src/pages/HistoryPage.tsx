import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  History,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { TextInput, Select } from '../components/ui/Input';
import { FindingBadge, ConfidenceBadge, StatusBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { useInvestigations, deleteInvestigation } from '../services/api';
import { getSessionId } from '../utils/session';
import { formatDate } from '../utils/findings';
import { FindingType } from '../types';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const sessionId = getSessionId();

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [findingFilter, setFindingFilter] = useState<string>('ALL');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: invData, refetch, isLoading } = useInvestigations(sessionId, page, 15);

  const rawItems = invData?.items || [];
  const totalItems = invData?.total || rawItems.length;
  const totalPages = invData?.total_pages || Math.ceil(totalItems / 15) || 1;

  // Filter items in memory
  const filteredItems = rawItems.filter((item) => {
    const matchesSearch =
      !searchTerm ||
      item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.input_text?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFinding =
      findingFilter === 'ALL' || item.finding === findingFilter;

    return matchesSearch && matchesFinding;
  });

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this investigation dossier?')) return;

    setDeletingId(id);
    try {
      await deleteInvestigation(id);
      refetch();
    } catch (err) {
      console.error('Delete investigation error:', err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            Investigation History
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Access past claim assessments and dossiers generated during this session.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/app/investigate')}
        >
          New Investigation
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 flex flex-col sm:flex-row items-center gap-3">
        <div className="flex-1 w-full">
          <TextInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search dossier claims, titles, or keywords..."
            leftIcon={<Search size={16} />}
          />
        </div>

        <div className="w-full sm:w-56">
          <Select
            value={findingFilter}
            onChange={(e) => setFindingFilter(e.target.value)}
          >
            <option value="ALL">All Verdicts</option>
            <option value="SUPPORTED">Supported</option>
            <option value="PARTIALLY_SUPPORTED">Partially Supported</option>
            <option value="CONTRADICTED">Contradicted</option>
            <option value="MISLEADING">Misleading</option>
            <option value="UNVERIFIED">Unverified</option>
            <option value="OPINION_OR_UNVERIFIABLE">Opinion</option>
          </Select>
        </div>
      </Card>

      {/* Investigations Table / List */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={History}
          title="No Matching Investigations"
          description={
            searchTerm || findingFilter !== 'ALL'
              ? 'No dossiers match your current filter settings. Try adjusting your query.'
              : 'Your workspace history is currently empty. Run a new scan or examine our demo cases.'
          }
          actionLabel="Start New Scan"
          onAction={() => navigate('/app/investigate')}
        />
      ) : (
        <div className="space-y-3">
          {filteredItems.map((inv) => (
            <Card
              key={inv.id}
              hover
              onClick={() => navigate(`/app/investigations/${inv.id}`)}
              className="p-4 cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <FindingBadge finding={inv.finding} size="sm" />
                  <ConfidenceBadge confidence={inv.confidence} size="sm" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
                    {inv.mode === 'QUICK_SCAN' ? 'Quick Scan' : 'Deep Dossier'}
                  </span>
                  {inv.is_demo && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                      Demo
                    </span>
                  )}
                </div>

                <h3 className="text-sm sm:text-base font-bold text-text-primary truncate">
                  {inv.title || inv.input_text}
                </h3>

                <p className="text-xs text-text-tertiary">
                  Created {formatDate(inv.created_at)} &bull; {inv.claims?.length || 1} claims analyzed &bull; {inv.sources?.length || 0} citations
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                <StatusBadge status={inv.status} />

                <button
                  type="button"
                  onClick={(e) => handleDelete(e, inv.id)}
                  disabled={deletingId === inv.id}
                  className="p-2 text-text-tertiary hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Delete dossier"
                >
                  <Trash2 size={16} />
                </button>

                <ArrowRight size={16} className="text-text-tertiary hover:text-brand-blue" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-border text-xs text-text-secondary">
          <span>
            Page {page} of {totalPages} ({totalItems} total)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              leftIcon={<ChevronLeft size={14} />}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              rightIcon={<ChevronRight size={14} />}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
