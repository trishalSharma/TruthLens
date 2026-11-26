export type FindingType =
  | 'SUPPORTED'
  | 'PARTIALLY_SUPPORTED'
  | 'CONTRADICTED'
  | 'MISLEADING'
  | 'UNVERIFIED'
  | 'OPINION_OR_UNVERIFIABLE';

export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export type InvestigationMode = 'QUICK_SCAN' | 'DEEP_INVESTIGATION';

export type InputType = 'TEXT' | 'URL' | 'FILE' | 'IMAGE';

export type SourceType =
  | 'ACADEMIC'
  | 'GOVERNMENT'
  | 'NEWS'
  | 'FACT_CHECK'
  | 'SOCIAL'
  | 'OFFICIAL'
  | 'PRIMARY'
  | 'OTHER';

export type EvidenceRelationship = 'SUPPORTS' | 'CONTRADICTS' | 'CONTEXT' | 'MENTIONS';

export type InvestigationStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface Source {
  id: string;
  url: string;
  title: string;
  publisher?: string;
  author?: string;
  publish_date?: string;
  source_type: SourceType;
  credibility_score?: number;
  reliability?: string;
  excerpt?: string;
  domain?: string;
}

export interface ClaimEvidence {
  id: string;
  claim_id?: string;
  source_id: string;
  source?: Source;
  relationship: EvidenceRelationship;
  quote?: string;
  explanation: string;
  strength?: number;
}

export interface Claim {
  id: string;
  investigation_id?: string;
  claim_text: string;
  finding: FindingType;
  confidence: ConfidenceLevel;
  explanation: string;
  order_index?: number;
  evidence?: ClaimEvidence[];
  supporting_sources_count?: number;
  contradicting_sources_count?: number;
}

export interface TimelineEvent {
  id: string;
  investigation_id?: string;
  date: string;
  time?: string;
  title: string;
  description: string;
  source_url?: string;
  source_title?: string;
}

export interface FollowUp {
  id: string;
  investigation_id: string;
  question: string;
  answer: string;
  created_at: string;
  sources?: Array<{
    title: string;
    url: string;
  }>;
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'investigation' | 'claim' | 'source' | 'entity';
  data?: Record<string, any>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: 'supports' | 'contradicts' | 'provides_context' | 'mentions';
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface Investigation {
  id: string;
  session_id: string;
  title: string;
  input_text: string;
  input_type: InputType;
  mode: InvestigationMode;
  status: InvestigationStatus;
  finding: FindingType;
  confidence: ConfidenceLevel;
  executive_summary: string;
  key_findings?: string[];
  limitations?: string;
  language: string;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  claims: Claim[];
  sources: Source[];
  timeline?: TimelineEvent[];
  follow_ups?: FollowUp[];
  graph_data?: GraphData;
}

export interface QuickScanRequest {
  claim: string;
  session_id?: string;
  language?: string;
}

export interface DeepInvestigationRequest {
  input_text: string;
  input_type?: InputType;
  session_id?: string;
  language?: string;
  url?: string;
  claim?: string;
}

export interface MediaComparisonItem {
  url?: string;
  text?: string;
  outlet_name?: string;
}

export interface MediaComparisonRequest {
  items: MediaComparisonItem[];
  session_id?: string;
}

export interface MediaComparisonResult {
  id?: string;
  overall_verdict: string;
  comparison_points: Array<{
    aspect: string;
    differences: string;
    alignment: string;
  }>;
  narrative_breakdown: Array<{
    outlet: string;
    framing: string;
    tone: string;
    key_omissions?: string;
  }>;
  fact_overlap_score: number;
  synthesis: string;
}

export interface SourceAnalysisRequest {
  url: string;
  session_id?: string;
}

export interface SourceProfile {
  url: string;
  domain: string;
  outlet_name: string;
  credibility_rating: string;
  score: number;
  bias_orientation?: string;
  transparency_level?: string;
  fact_check_history?: string;
  ownership?: string;
  key_characteristics: string[];
  recent_assessments?: Array<{
    claim: string;
    verdict: string;
  }>;
}

export interface AnalyticsData {
  total_investigations: number;
  findings_distribution: Record<FindingType, number>;
  activity_over_time: Array<{
    date: string;
    count: number;
  }>;
  confidence_distribution: Record<ConfidenceLevel, number>;
  categories_distribution?: Array<{
    category: string;
    count: number;
  }>;
}

export interface DemoCase {
  id: string;
  title: string;
  claim: string;
  verdict: FindingType;
  confidence: ConfidenceLevel;
  category: string;
  summary: string;
  description: string;
  investigation: Investigation;
}

export interface PaginatedInvestigations {
  items: Investigation[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
