import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import {
  Investigation,
  QuickScanRequest,
  DeepInvestigationRequest,
  GraphData,
  TimelineEvent,
  FollowUp,
  MediaComparisonRequest,
  MediaComparisonResult,
  SourceAnalysisRequest,
  SourceProfile,
  AnalyticsData,
  DemoCase,
  PaginatedInvestigations,
  FindingType,
  ConfidenceLevel,
  Source,
  Claim,
  EvidenceRelationship,
} from '../types';
import { getSessionId } from '../utils/session';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 90000,
});

// Add session id interceptor
apiClient.interceptors.request.use((config) => {
  const sessionId = getSessionId();
  if (sessionId) {
    config.headers['X-Session-ID'] = sessionId;
  }
  return config;
});

function mapRelationship(rawRel?: string): EvidenceRelationship {
  const val = String(rawRel || '').toLowerCase();
  if (val === 'supports') return 'SUPPORTS';
  if (val === 'contradicts') return 'CONTRADICTS';
  if (val === 'mentions') return 'MENTIONS';
  return 'CONTEXT';
}

function mapInputTypeToBackend(inputType?: string): string {
  const val = String(inputType || 'TEXT').toUpperCase();
  if (val === 'URL') return 'url';
  if (val === 'FILE') return 'pdf';
  if (val === 'IMAGE') return 'image';
  return 'text_claim';
}

function mapModeFromBackend(mode?: string): Investigation['mode'] {
  const val = String(mode || '').toLowerCase();
  if (val === 'quick_scan') return 'QUICK_SCAN';
  return 'DEEP_INVESTIGATION';
}

function mapInputTypeFromBackend(inputType?: string): Investigation['input_type'] {
  const val = String(inputType || '').toLowerCase();
  if (val === 'url') return 'URL';
  if (val === 'pdf' || val === 'file') return 'FILE';
  if (val === 'image') return 'IMAGE';
  return 'TEXT';
}

export function normalizeInvestigation(raw: any): Investigation {
  if (!raw) return raw;
  // Already normalized frontend object
  if (raw.finding && Array.isArray(raw.sources) && raw.claims?.[0]?.claim_text !== undefined) {
    return raw as Investigation;
  }

  const sourceMap = new Map<string, Source>();
  const claims: Claim[] = (raw.claims || []).map((c: any, idx: number) => {
    const rawLinks = c.evidence_links || c.evidence || [];
    const evidence = rawLinks.map((ev: any) => {
      let mappedSource: Source | undefined = undefined;
      if (ev.source) {
        if (!sourceMap.has(ev.source.id)) {
          sourceMap.set(ev.source.id, {
            id: ev.source.id,
            url: ev.source.url,
            title: ev.source.title,
            publisher: ev.source.publisher,
            publish_date: ev.source.published_at ? String(ev.source.published_at).slice(0, 10) : ev.source.publish_date,
            source_type: (String(ev.source.source_type || 'OTHER').toUpperCase()) as Source['source_type'],
            excerpt: ev.source.excerpt,
            domain: ev.source.domain,
          });
        }
        mappedSource = sourceMap.get(ev.source.id);
      }

      return {
        id: ev.id,
        claim_id: ev.claim_id,
        source_id: ev.source_id,
        source: mappedSource,
        relationship: mapRelationship(ev.relationship),
        explanation: ev.explanation || '',
        strength: ev.relevance_score ?? ev.strength,
      };
    });

    return {
      id: c.id,
      investigation_id: c.investigation_id,
      claim_text: c.text || c.claim_text || '',
      finding: (c.finding || 'UNVERIFIED') as FindingType,
      confidence: (String(c.confidence || 'LOW').toUpperCase()) as ConfidenceLevel,
      explanation: c.explanation || '',
      order_index: idx,
      evidence,
      supporting_sources_count: evidence.filter((e: any) => e.relationship === 'SUPPORTS').length,
      contradicting_sources_count: evidence.filter((e: any) => e.relationship === 'CONTRADICTS').length,
    };
  });

  const sources: Source[] = Array.isArray(raw.sources) && raw.sources.length > 0
    ? raw.sources
    : Array.from(sourceMap.values());

  const timeline: TimelineEvent[] = (raw.timeline_events || raw.timeline || []).map((ev: any) => ({
    id: ev.id,
    investigation_id: ev.investigation_id,
    date: ev.event_date || ev.date || 'Undated',
    title: ev.title || (ev.event_description || '').slice(0, 70),
    description: ev.event_description || ev.description || '',
    source_url: ev.source?.url || ev.source_url,
    source_title: ev.source?.title || ev.source_title,
  }));

  const graphData: GraphData = raw.graph_data || {
    nodes: [
      { id: 'inv', label: raw.title || 'Investigation', type: 'investigation' },
      ...claims.map((c, i) => ({
        id: c.id || `c-${i}`,
        label: c.claim_text.slice(0, 50),
        type: 'claim' as const,
      })),
      ...sources.map((s, i) => ({
        id: s.id || `s-${i}`,
        label: (s.title || s.domain || 'Source').slice(0, 50),
        type: 'source' as const,
      })),
    ],
    edges: [
      ...claims.map((c, i) => ({
        id: `e-inv-${i}`,
        source: 'inv',
        target: c.id || `c-${i}`,
        type: 'mentions' as const,
      })),
      ...claims.flatMap((c, ci) =>
        (c.evidence || []).map((ev, ei) => ({
          id: `e-ev-${ci}-${ei}`,
          source: ev.source_id,
          target: c.id || `c-${ci}`,
          type: (ev.relationship === 'SUPPORTS'
            ? 'supports'
            : ev.relationship === 'CONTRADICTS'
            ? 'contradicts'
            : 'provides_context') as 'supports' | 'contradicts' | 'provides_context',
          label: ev.relationship.toLowerCase(),
        }))
      ),
    ],
  };

  return {
    id: raw.id,
    session_id: raw.session_id,
    title: raw.title,
    input_text: raw.original_input || raw.input_text || '',
    input_type: mapInputTypeFromBackend(raw.input_type),
    mode: mapModeFromBackend(raw.investigation_mode || raw.mode),
    status: (String(raw.status || 'COMPLETED').toUpperCase()) as Investigation['status'],
    finding: (raw.overall_finding || raw.finding || 'UNVERIFIED') as FindingType,
    confidence: (String(raw.confidence_level || raw.confidence || 'LOW').toUpperCase()) as ConfidenceLevel,
    executive_summary: raw.executive_summary || '',
    key_findings: raw.key_findings,
    limitations: raw.limitations,
    language: raw.language || 'en',
    is_demo: Boolean(raw.is_demo),
    created_at: raw.created_at,
    updated_at: raw.updated_at,
    claims,
    sources,
    timeline,
    follow_ups: raw.follow_ups || [],
    graph_data: graphData,
  };
}

// API Functions

export async function healthCheck(): Promise<{ status: string; services?: Record<string, boolean>; version?: string; ai_configured?: boolean; search_providers?: string[]; demo_mode?: boolean }> {
  const { data } = await apiClient.get('/api/health');
  return data;
}

export async function quickScan(request: QuickScanRequest): Promise<Investigation> {
  const sessionId = request.session_id || getSessionId();
  const { data } = await apiClient.post('/api/investigations/quick-scan', {
    text: request.claim,
    session_id: sessionId,
  });
  return normalizeInvestigation(data);
}

export async function deepInvestigation(request: DeepInvestigationRequest): Promise<Investigation> {
  const sessionId = request.session_id || getSessionId();
  const { data } = await apiClient.post('/api/investigations/deep', {
    content: request.input_text,
    input_type: mapInputTypeToBackend(request.input_type),
    url: request.url,
    session_id: sessionId,
    language: request.language || 'en',
  });
  return normalizeInvestigation(data);
}

export async function getInvestigations(
  sessionId?: string,
  page: number = 1,
  limit: number = 20
): Promise<PaginatedInvestigations> {
  const sid = sessionId || getSessionId();
  const { data } = await apiClient.get('/api/investigations', {
    params: { session_id: sid, page, limit },
  });

  if (Array.isArray(data)) {
    return {
      items: data.map(normalizeInvestigation),
      total: data.length,
      page,
      limit,
      total_pages: Math.ceil(data.length / limit) || 1,
    };
  }
  return {
    ...data,
    items: (data.items || []).map(normalizeInvestigation),
  };
}

export async function getInvestigation(id: string): Promise<Investigation> {
  const { data } = await apiClient.get(`/api/investigations/${id}`);
  return normalizeInvestigation(data);
}

export async function deleteInvestigation(id: string): Promise<{ success: boolean }> {
  const { data } = await apiClient.delete(`/api/investigations/${id}`);
  return data;
}

export async function submitFollowUp(id: string, question: string): Promise<FollowUp> {
  const { data } = await apiClient.post(`/api/investigations/${id}/follow-up`, {
    question,
  });
  return data;
}

export async function getInvestigationGraph(id: string): Promise<GraphData> {
  const { data } = await apiClient.get(`/api/investigations/${id}/graph`);
  return data;
}

export async function getInvestigationTimeline(id: string): Promise<TimelineEvent[]> {
  const { data } = await apiClient.get(`/api/investigations/${id}/timeline`);
  return data;
}

export async function downloadReport(id: string): Promise<Blob> {
  const response = await apiClient.get(`/api/investigations/${id}/report`, {
    responseType: 'blob',
  });
  return response.data;
}

export async function compareMedia(request: MediaComparisonRequest): Promise<MediaComparisonResult> {
  const sessionId = request.session_id || getSessionId();
  const urls = request.items.map((i) => i.url).filter(Boolean) as string[];
  const texts = request.items.map((i) => i.text).filter(Boolean) as string[];
  const { data } = await apiClient.post('/api/media/compare', {
    urls: urls.length > 0 ? urls : undefined,
    texts: texts.length > 0 ? texts : undefined,
    session_id: sessionId,
  });
  return data;
}

export async function analyzeSource(request: SourceAnalysisRequest): Promise<SourceProfile> {
  const sessionId = request.session_id || getSessionId();
  const { data } = await apiClient.post('/api/source/analyze', {
    ...request,
    session_id: sessionId,
  });
  return data;
}

export async function uploadFile(formData: FormData): Promise<{ text: string; file_type: string; filename: string }> {
  const { data } = await apiClient.post('/api/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
}

export async function getAnalytics(sessionId?: string): Promise<AnalyticsData> {
  const sid = sessionId || getSessionId();
  const { data } = await apiClient.get('/api/analytics', {
    params: { session_id: sid },
  });
  return data;
}

export async function getDemoCases(): Promise<DemoCase[]> {
  const { data } = await apiClient.get('/api/demo/cases');
  return data;
}

export async function getDemoCase(id: string): Promise<DemoCase> {
  const { data } = await apiClient.get(`/api/demo/cases/${id}`);
  return data;
}

// React Query Hooks

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: healthCheck,
    retry: 1,
    refetchInterval: 30000,
  });
}

export function useInvestigations(sessionId?: string, page = 1, limit = 20) {
  const sid = sessionId || getSessionId();
  return useQuery({
    queryKey: ['investigations', sid, page, limit],
    queryFn: () => getInvestigations(sid, page, limit),
  });
}

export function useInvestigation(id: string | undefined) {
  return useQuery({
    queryKey: ['investigation', id],
    queryFn: () => (id ? getInvestigation(id) : Promise.reject('No ID')),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data && (data.status === 'PENDING' || data.status === 'PROCESSING')) {
        return 3000;
      }
      return false;
    },
  });
}

export function useAnalytics(sessionId?: string) {
  const sid = sessionId || getSessionId();
  return useQuery({
    queryKey: ['analytics', sid],
    queryFn: () => getAnalytics(sid),
  });
}

export function useDemoCases() {
  return useQuery({
    queryKey: ['demo-cases'],
    queryFn: getDemoCases,
  });
}

export function useDemoCase(id: string | undefined) {
  return useQuery({
    queryKey: ['demo-case', id],
    queryFn: () => (id ? getDemoCase(id) : Promise.reject('No ID')),
    enabled: Boolean(id),
  });
}

export function useInvestigationGraph(id: string | undefined) {
  return useQuery({
    queryKey: ['investigation-graph', id],
    queryFn: () => (id ? getInvestigationGraph(id) : Promise.reject('No ID')),
    enabled: Boolean(id),
  });
}

export function useInvestigationTimeline(id: string | undefined) {
  return useQuery({
    queryKey: ['investigation-timeline', id],
    queryFn: () => (id ? getInvestigationTimeline(id) : Promise.reject('No ID')),
    enabled: Boolean(id),
  });
}
