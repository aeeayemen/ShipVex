/**
 * Peer Agent Site - Type Definitions
 * Worldwide Agentic Web MVP Profile 0.3
 */

export interface PublishedNetwork {
  front_man: string;
  hocon: string;
  description: string;
  version?: string;
  author?: string;
  capabilities?: string[];
}

export interface SiteInference {
  recommended_router?: string;
  recommended_model?: string;
  router_inheritance_policy?: string;
  requires_caller_credentials?: boolean;
}

export interface PeerPolicy {
  allow_outbound_links: boolean;
  default_sly_data_boundary: 'deny-all' | 'allow-permitted';
  allowed_schemes?: string[];
  require_user_consent: boolean;
  max_execution_hops?: number;
  invocation_timeout_ms?: number;
}

export interface AgentManifest {
  spec_version: '0.3';
  site_id: string;
  name: string;
  description: string;
  canonical_origin?: string;
  published_at?: string;
  networks: Record<string, PublishedNetwork>;
  site_inference?: SiteInference;
  peer_policy: PeerPolicy;
}

export interface AgentNode {
  agent_id: string;
  role: string;
  instruction: string;
  delegates?: string[];
  actions?: string[];
  sly_data_access?: {
    read?: string[];
    write?: string[];
  };
}

export interface SlyDataRules {
  default_boundary: 'deny' | 'allow';
  allowed_fields: string[];
  strictly_blocked_patterns: string[];
}

export interface NeuroSanNetwork {
  network_id: string;
  version: string;
  name: string;
  description: string;
  front_man: string;
  agents: Record<string, AgentNode>;
  sly_data_rules: SlyDataRules;
  execution_constraints?: {
    max_hops: number;
    max_agent_invocations: number;
    timeout_ms: number;
  };
}

export interface BYOKConfig {
  routerUrl: string;
  apiKey: string;
  model: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'agent';
  agentId?: string;
  content: string;
  timestamp: string;
}
