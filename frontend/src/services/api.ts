import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
} from '../types';
import { getSessionId } from '../utils/session';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

// Add session id interceptor
apiClient.interceptors.request.use((config) => {
  const sessionId = getSessionId();
  if (sessionId) {
    config.headers['X-Session-ID'] = sessionId;
  }
  return config;
});

// API Functions

export async function healthCheck(): Promise<{ status: string; services?: Record<string, boolean>; version?: string }> {
  const { data } = await apiClient.get('/api/health');
  return data;
}

export async function quickScan(request: QuickScanRequest): Promise<Investigation> {
  const sessionId = request.session_id || getSessionId();
  const { data } = await apiClient.post('/api/investigations/quick-scan', {
    ...request,
    session_id: sessionId,
  });
  return data;
}

export async function deepInvestigation(request: DeepInvestigationRequest): Promise<Investigation> {
  const sessionId = request.session_id || getSessionId();
  const { data } = await apiClient.post('/api/investigations/deep', {
    ...request,
    session_id: sessionId,
  });
  return data;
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
  
  // Normalize if backend returns array instead of paginated object
  if (Array.isArray(data)) {
    return {
      items: data,
      total: data.length,
      page,
      limit,
      total_pages: Math.ceil(data.length / limit) || 1,
    };
  }
  return data;
}

export async function getInvestigation(id: string): Promise<Investigation> {
  const { data } = await apiClient.get(`/api/investigations/${id}`);
  return data;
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
  const { data } = await apiClient.post('/api/media/compare', {
    ...request,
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
  const { data } = await apiClient.post('/api/upload', formData, {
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
