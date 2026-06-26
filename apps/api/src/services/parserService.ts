import path from 'path';
import { IVisualizationConfig, Difficulty } from '@leetcode-navigator/shared-types';

interface ParsedProblem {
  problemNumber: number;
  title: string;
  difficulty: Difficulty;
  topics: string[];
  sourceCode: string;
  visualizationConfig?: IVisualizationConfig;
}

// Helper to parse lists like "[Array, Dynamic Programming]" or "Array, DP"
const parseTags = (tagStr: string): string[] => {
  const cleaned = tagStr.replace(/[\[\]]/g, '');
  return cleaned
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
};

// Generates default template visualization configuration based on topics/tags
export const generateDefaultVisualization = (
  topics: string[],
  title: string
): IVisualizationConfig => {
  const lowerTitle = title.toLowerCase();
  const lowerTags = topics.map((t) => t.toLowerCase());

  // 1. Linked List Default Visualizer
  if (lowerTags.includes('linked list') || lowerTitle.includes('linked list') || lowerTitle.includes('reverse list') || lowerTitle.includes('cycle')) {
    return {
      type: 'linked-list',
      initialState: {
        nodes: [
          { id: '1', val: 10, next: '2' },
          { id: '2', val: 20, next: '3' },
          { id: '3', val: 30, next: '4' },
          { id: '4', val: 40, next: '5' },
          { id: '5', val: 50, next: null },
        ],
      },
      steps: [
        {
          description: 'Initialize head pointer at start node.',
          pointers: [{ name: 'head', position: '1' }, { name: 'curr', position: '1' }],
          highlights: [{ elementId: '1', color: '#3b82f6' }],
        },
        {
          description: 'Advance curr pointer to next node.',
          pointers: [{ name: 'head', position: '1' }, { name: 'curr', position: '2' }],
          highlights: [{ elementId: '2', color: '#3b82f6' }],
        },
        {
          description: 'Advance curr pointer to next node.',
          pointers: [{ name: 'head', position: '1' }, { name: 'curr', position: '3' }],
          highlights: [{ elementId: '3', color: '#3b82f6' }],
        },
        {
          description: 'Advance curr pointer to next node.',
          pointers: [{ name: 'head', position: '1' }, { name: 'curr', position: '4' }],
          highlights: [{ elementId: '4', color: '#3b82f6' }],
        },
        {
          description: 'Advance curr pointer to last node.',
          pointers: [{ name: 'head', position: '1' }, { name: 'curr', position: '5' }],
          highlights: [{ elementId: '5', color: '#3b82f6' }],
        },
        {
          description: 'curr moves off the list (becomes null).',
          pointers: [{ name: 'head', position: '1' }, { name: 'curr', position: null }],
        },
      ],
    };
  }

  // 2. Array Default Visualizer
  if (lowerTags.includes('array') || lowerTags.includes('two pointers') || lowerTags.includes('sliding window') || lowerTitle.includes('sum') || lowerTitle.includes('sort')) {
    return {
      type: 'array',
      initialState: {
        array: [12, 35, 9, 56, 24, 15],
      },
      steps: [
        {
          description: 'Initialize search from the beginning of array.',
          pointers: [{ name: 'i', position: 0 }],
          highlights: [{ elementId: 0, color: '#3b82f6' }],
        },
        {
          description: 'Scan next index.',
          pointers: [{ name: 'i', position: 1 }],
          highlights: [{ elementId: 1, color: '#3b82f6' }],
        },
        {
          description: 'Scan next index.',
          pointers: [{ name: 'i', position: 2 }],
          highlights: [{ elementId: 2, color: '#3b82f6' }],
        },
        {
          description: 'Found element matching scan condition.',
          pointers: [{ name: 'i', position: 2 }],
          highlights: [{ elementId: 2, color: '#22c55e' }],
        },
        {
          description: 'Resume scanning.',
          pointers: [{ name: 'i', position: 3 }],
          highlights: [{ elementId: 3, color: '#3b82f6' }],
        },
        {
          description: 'Advance pointer.',
          pointers: [{ name: 'i', position: 4 }],
          highlights: [{ elementId: 4, color: '#3b82f6' }],
        },
        {
          description: 'Scan final element.',
          pointers: [{ name: 'i', position: 5 }],
          highlights: [{ elementId: 5, color: '#3b82f6' }],
        },
      ],
    };
  }

  // 3. Tree Default Visualizer
  if (lowerTags.includes('tree') || lowerTags.includes('binary tree') || lowerTitle.includes('tree') || lowerTitle.includes('bst') || lowerTitle.includes('traverse')) {
    return {
      type: 'tree',
      initialState: {
        rootId: '1',
        nodes: [
          { id: '1', val: 4, left: '2', right: '3' },
          { id: '2', val: 2, left: '4', right: '5' },
          { id: '3', val: 6, left: null, right: null },
          { id: '4', val: 1, left: null, right: null },
          { id: '5', val: 3, left: null, right: null },
        ],
        stack: [],
      },
      steps: [
        {
          description: 'Invoke traverse function on root node 4.',
          pointers: [{ name: 'node', position: '1' }],
          highlights: [{ elementId: '1', color: '#3b82f6' }],
          dataChanges: [{ path: 'stack', newValue: ['traverse(4)'] }],
        },
        {
          description: 'Traverse left child of root, node 2.',
          pointers: [{ name: 'node', position: '2' }],
          highlights: [{ elementId: '2', color: '#3b82f6' }],
          dataChanges: [{ path: 'stack', newValue: ['traverse(4)', 'traverse(2)'] }],
        },
        {
          description: 'Traverse left child of node 2, leaf node 1.',
          pointers: [{ name: 'node', position: '4' }],
          highlights: [{ elementId: '4', color: '#3b82f6' }],
          dataChanges: [{ path: 'stack', newValue: ['traverse(4)', 'traverse(2)', 'traverse(1)'] }],
        },
        {
          description: 'Pop stack: return from leaf node 1.',
          pointers: [{ name: 'node', position: '2' }],
          highlights: [{ elementId: '4', color: '#10b981' }],
          dataChanges: [{ path: 'stack', newValue: ['traverse(4)', 'traverse(2)'] }],
        },
        {
          description: 'Traverse right child of node 2, leaf node 3.',
          pointers: [{ name: 'node', position: '5' }],
          highlights: [{ elementId: '5', color: '#3b82f6' }],
          dataChanges: [{ path: 'stack', newValue: ['traverse(4)', 'traverse(2)', 'traverse(3)'] }],
        },
        {
          description: 'Pop stack: return from node 3 and node 2.',
          pointers: [{ name: 'node', position: '1' }],
          highlights: [{ elementId: '5', color: '#10b981' }, { elementId: '2', color: '#10b981' }],
          dataChanges: [{ path: 'stack', newValue: ['traverse(4)'] }],
        },
        {
          description: 'Traverse right child of root, node 6.',
          pointers: [{ name: 'node', position: '3' }],
          highlights: [{ elementId: '3', color: '#3b82f6' }],
          dataChanges: [{ path: 'stack', newValue: ['traverse(4)', 'traverse(6)'] }],
        },
        {
          description: 'Pop stack: Return from node 6 and finished traversal.',
          pointers: [],
          highlights: [{ elementId: '3', color: '#10b981' }, { elementId: '1', color: '#10b981' }],
          dataChanges: [{ path: 'stack', newValue: [] }],
        },
      ],
    };
  }

  // 4. Graph Default Visualizer
  if (lowerTags.includes('graph') || lowerTags.includes('bfs') || lowerTags.includes('dfs') || lowerTitle.includes('graph') || lowerTitle.includes('dijkstra') || lowerTitle.includes('path')) {
    return {
      type: 'graph',
      initialState: {
        nodes: [
          { id: 'A', val: 'A' },
          { id: 'B', val: 'B' },
          { id: 'C', val: 'C' },
          { id: 'D', val: 'D' },
          { id: 'E', val: 'E' },
        ],
        edges: [
          { from: 'A', to: 'B', weight: 4 },
          { from: 'A', to: 'C', weight: 2 },
          { from: 'B', to: 'D', weight: 5 },
          { from: 'C', to: 'D', weight: 8 },
          { from: 'D', to: 'E', weight: 3 },
        ],
        queue: [],
      },
      steps: [
        {
          description: 'Start traversal at node A. Add to queue.',
          pointers: [{ name: 'curr', position: 'A' }],
          highlights: [{ elementId: 'A', color: '#3b82f6' }],
          dataChanges: [{ path: 'queue', newValue: ['A'] }],
        },
        {
          description: 'Dequeue A. Visit neighbors B and C. Add them to queue.',
          pointers: [{ name: 'curr', position: 'A' }],
          highlights: [
            { elementId: 'A', color: '#10b981' },
            { elementId: 'edge-A-B', color: '#3b82f6' },
            { elementId: 'edge-A-C', color: '#3b82f6' },
          ],
          dataChanges: [{ path: 'queue', newValue: ['B', 'C'] }],
        },
        {
          description: 'Visit node B from queue.',
          pointers: [{ name: 'curr', position: 'B' }],
          highlights: [
            { elementId: 'A', color: '#10b981' },
            { elementId: 'B', color: '#3b82f6' },
          ],
          dataChanges: [{ path: 'queue', newValue: ['C'] }],
        },
        {
          description: 'Visit node C from queue.',
          pointers: [{ name: 'curr', position: 'C' }],
          highlights: [
            { elementId: 'A', color: '#10b981' },
            { elementId: 'B', color: '#10b981' },
            { elementId: 'C', color: '#3b82f6' },
          ],
          dataChanges: [{ path: 'queue', newValue: [] }],
        },
      ],
    };
  }

  // 5. Generic Fallback
  return {
    type: 'generic',
    initialState: {
      step: 0,
      status: 'Ready',
      solutionCount: 0,
    },
    steps: [
      {
        description: 'Initialize algorithm states.',
        highlights: [{ elementId: 'status', color: '#3b82f6' }],
      },
      {
        description: 'Compute step logic.',
        highlights: [{ elementId: 'step', color: '#3b82f6' }],
        dataChanges: [
          { path: 'step', newValue: 1 },
          { path: 'status', newValue: 'Running' },
        ],
      },
      {
        description: 'Update solution result.',
        highlights: [{ elementId: 'solutionCount', color: '#22c55e' }],
        dataChanges: [
          { path: 'step', newValue: 2 },
          { path: 'solutionCount', newValue: 1 },
          { path: 'status', newValue: 'Completed' },
        ],
      },
    ],
  };
};

export const parseJavaFile = (
  content: string,
  filePath: string
): ParsedProblem => {
  const filename = path.basename(filePath);

  // Initialize defaults
  let problemNumber = 0;
  let title = '';
  let difficulty: Difficulty = 'Medium';
  let topics: string[] = [];
  let sourceCode = content;

  // 1. Check for YAML Frontmatter (traditional or comment block)
  // Format: /*--- or --- at the start
  const frontmatterRegex = /^(?:\/\*---|\-\-\-)\r?\n([\s\S]*?)\r?\n(?:\-\-\-\*\/|\-\-\-)/;
  const match = content.match(frontmatterRegex);

  if (match) {
    const yamlContent = match[1];
    // Simple line by line extraction
    const lines = yamlContent.split('\n');
    lines.forEach((line) => {
      const idx = line.indexOf(':');
      if (idx !== -1) {
        const key = line.substring(0, idx).trim().toLowerCase();
        const value = line.substring(idx + 1).trim();

        if (key === 'number' || key === 'id') {
          problemNumber = parseInt(value, 10) || 0;
        } else if (key === 'title') {
          title = value.replace(/^['"]|['"]$/g, ''); // strip quotes
        } else if (key === 'difficulty') {
          const rawDifficulty = value.replace(/^['"]|['"]$/g, '');
          if (['Easy', 'Medium', 'Hard'].includes(rawDifficulty)) {
            difficulty = rawDifficulty as Difficulty;
          }
        } else if (key === 'topics' || key === 'tags') {
          topics = parseTags(value);
        }
      }
    });

    // Remove frontmatter block from source code to display clean Java in editor
    sourceCode = content.replace(frontmatterRegex, '').trim();
  }

  // 2. Parse Javadoc Comments or regular comments fallback if values are still empty
  if (!problemNumber || !title) {
    const numberRegex = /(?:@number|Problem:|LeetCode)\s*(\d+)/i;
    const difficultyRegex = /(?:@difficulty|Difficulty:)\s*(Easy|Medium|Hard)/i;
    const topicsRegex = /(?:@topics|@tags|Topics:)\s*(.*)/i;
    const titleRegex = /(?:@title|Title:)\s*(.*)/i;

    const numMatch = content.match(numberRegex);
    if (numMatch) problemNumber = parseInt(numMatch[1], 10);

    const diffMatch = content.match(difficultyRegex);
    if (diffMatch && ['Easy', 'Medium', 'Hard'].includes(diffMatch[1])) {
      difficulty = diffMatch[1] as Difficulty;
    }

    const topicsMatch = content.match(topicsRegex);
    if (topicsMatch) {
      topics = parseTags(topicsMatch[1]);
    }

    const titleMatch = content.match(titleRegex);
    if (titleMatch) {
      title = titleMatch[1].trim();
    }
  }

  // 3. Path segment and filename fallbacks (e.g. 0001-two-sum.java or 1250-longest-common-subsequence/longest-common-subsequence.java)
  if (!problemNumber || !title) {
    // 3a. Scan all path components (directories + filename) for leading digits
    const segments = filePath.split(/[/\\]/);
    for (const segment of segments) {
      const segmentMatch = segment.match(/^(\d+)/);
      if (segmentMatch) {
        if (!problemNumber) {
          problemNumber = parseInt(segmentMatch[1], 10);
        }
        break;
      }
    }

    const fileBase = filename.replace(/\.java$/i, '');
    const numberMatch = fileBase.match(/^(\d+)[-_]?/);

    if (numberMatch) {
      if (!problemNumber) {
        problemNumber = parseInt(numberMatch[1], 10);
      }
      if (!title) {
        // Strip the number and replace dash/underscore with spaces
        const namePart = fileBase.substring(numberMatch[0].length);
        title = namePart
          .split(/[-_]+/)
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
          .trim();
      }
    } else {
      // CamelCase or kebab-case filenames without leading numbers, e.g., "TwoSum.java" or "longest-common-subsequence.java"
      if (!title) {
        if (fileBase.includes('-') || fileBase.includes('_')) {
          title = fileBase
            .split(/[-_]+/)
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
            .trim();
        } else {
          title = fileBase.replace(/([A-Z])/g, ' $1').trim();
        }
      }
    }
  }

  // Final clean up
  if (!title) {
    title = filename.replace(/\.java$/i, '');
  }
  if (!problemNumber) {
    // Auto increment fallback sequence or tag mapping rather than single static 9999
    // Since problemNumber is unique index in DB, we can use a hash-based unique number
    // to avoid key duplication for files missing numbers
    let hash = 0;
    for (let i = 0; i < filePath.length; i++) {
      hash = filePath.charCodeAt(i) + ((hash << 5) - hash);
    }
    problemNumber = Math.abs(hash % 1000000) + 10000; // Generate safe unique number >= 10000
  }

  // Auto generate a template visualization config based on tags/topics
  const visualizationConfig = generateDefaultVisualization(topics, title);

  return {
    problemNumber,
    title,
    difficulty,
    topics,
    sourceCode,
    visualizationConfig,
  };
};
