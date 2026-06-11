/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  isMvpPlan?: boolean;
  isLeadForm?: boolean;
  mvpData?: MvpPlan;
}

export interface MvpPlan {
  title: string;
  targetUser: string;
  coreFeatures: string[];
  aiCapabilities: string[];
  timelineWeeks: string; // e.g., "2-3 weeks"
  deploymentPlan: string;
}

export interface ClientLead {
  id: string;
  name: string;
  email: string;
  idea: string;
  mvpPlan?: MvpPlan;
  createdAt: string;
  status: 'new' | 'contacted' | 'scheduled';
  notes?: string;
}
