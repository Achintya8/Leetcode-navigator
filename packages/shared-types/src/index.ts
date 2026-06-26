export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Highlight {
  elementId: string | number;
  color: string;
}

export interface Pointer {
  name: string;
  position: string | number | null; // e.g. node ID, array index, or null
  color?: string;
}

export interface DataChange {
  path: string; // e.g. 'nodes.A.val' or 'array.0'
  newValue: any;
}

export interface IVisualizationStep {
  description: string;
  highlights?: Highlight[];
  pointers?: Pointer[];
  dataChanges?: DataChange[];
  duration?: number; // ms
}

export interface IVisualizationConfig {
  type: 'linked-list' | 'array' | 'tree' | 'graph' | 'generic';
  initialState: any; // Type depends on visualization type
  steps: IVisualizationStep[];
}

export interface IProblem {
  _id: string;
  problemNumber: number;
  title: string;
  difficulty: Difficulty;
  topics: string[];
  sourceCode: string;
  filePath: string;
  githubSha: string;
  lastSyncedAt: string | Date;
  starred: boolean;
  notes: string;
  customLists: string[]; // references CustomList._id
  visualizationConfig?: IVisualizationConfig;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface ICustomList {
  _id: string;
  name: string;
  description: string;
  problemIds: string[]; // references Problem._id
  order?: number[];
  createdAt?: string | Date;
}

export type SyncStatus = 'success' | 'partial' | 'failed';

export interface ISyncLog {
  _id: string;
  status: SyncStatus;
  problemsAdded: number;
  problemsUpdated: number;
  syncErrors: string[];
  startedAt: string | Date;
  completedAt?: string | Date;
}
