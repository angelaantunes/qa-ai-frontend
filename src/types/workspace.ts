export interface Repository {
  id: string;
  name: string;
  url: string;
  status: "active" | "syncing" | "error";
  lastUpdated: string;
  issueCount: number;
}

export interface Issue {
  id: string;
  number: number;
  title: string;
  description: string;
  status: "open" | "closed" | "in_progress";
  priority: "low" | "medium" | "high" | "critical";
  assignee?: string;
  createdAt: string;
  updatedAt: string;
  labels: string[];
  scenarios?: Scenario[];
}

export interface Scenario {
  id: string | number;
  title: string;
  description: string;
  preconditions: string[];
  steps: string[];
  expectedResult: string;
  priority: "low" | "medium" | "high";
  lastRunStatus?: "pending" | "passed" | "failed";
  manualTest?: string | null;
  automatedTest?: string | null;
}

export interface Board {
  id: string;
  name: string;
  repositories: Repository[];
  createdAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  boards: Board[];
  ungroupedRepos: Repository[];
  createdAt: string;
  updatedAt: string;
}
