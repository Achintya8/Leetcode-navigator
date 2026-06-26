import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import mongoose from 'mongoose';
import { Problem } from '../models/Problem';
import { CustomList } from '../models/CustomList';
import { SyncLog } from '../models/SyncLog';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/leetcode-navigator';

const seedProblems = [
  {
    problemNumber: 206,
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    topics: ['Linked List', 'Recursion'],
    filePath: 'solutions/206-reverse-linked-list.java',
    githubSha: 'd2a348c82361b2390a36e522ff611623910c8121',
    lastSyncedAt: new Date(),
    starred: true,
    notes: '### Approach\n\nUse three pointers: `prev`, `curr`, and `next`.\nIterate through the linked list, redirecting `curr.next` to `prev` and advancing pointers.\n\n### Complexity\n- **Time Complexity:** $O(N)$ where $N$ is the number of nodes.\n- **Space Complexity:** $O(1)$ auxiliary space.',
    sourceCode: `/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }
}`,
    visualizationConfig: {
      type: 'linked-list',
      initialState: {
        nodes: [
          { id: '1', val: 1, next: '2' },
          { id: '2', val: 2, next: '3' },
          { id: '3', val: 3, next: null }
        ]
      },
      steps: [
        {
          description: 'Initialize pointers: curr points to head (Node 1), prev points to null.',
          pointers: [{ name: 'curr', position: '1' }, { name: 'prev', position: null }],
          highlights: [{ elementId: '1', color: '#3b82f6' }]
        },
        {
          description: 'Save next node: temp = curr.next (Node 2).',
          pointers: [{ name: 'curr', position: '1' }, { name: 'prev', position: null }, { name: 'temp', position: '2' }],
          highlights: [{ elementId: '1', color: '#3b82f6' }]
        },
        {
          description: 'Reverse pointer direction: redirect curr.next (Node 1) to point to prev (null).',
          pointers: [{ name: 'curr', position: '1' }, { name: 'prev', position: null }, { name: 'temp', position: '2' }],
          dataChanges: [{ path: 'nodes.0.next', newValue: null }],
          highlights: [{ elementId: '1', color: '#ef4444' }]
        },
        {
          description: 'Advance prev pointer: prev = curr (Node 1).',
          pointers: [{ name: 'curr', position: '1' }, { name: 'prev', position: '1' }, { name: 'temp', position: '2' }],
          highlights: [{ elementId: '1', color: '#ef4444' }]
        },
        {
          description: 'Advance curr pointer: curr = temp (Node 2).',
          pointers: [{ name: 'curr', position: '2' }, { name: 'prev', position: '1' }],
          highlights: [{ elementId: '2', color: '#3b82f6' }]
        },
        {
          description: 'Save next node: temp = curr.next (Node 3).',
          pointers: [{ name: 'curr', position: '2' }, { name: 'prev', position: '1' }, { name: 'temp', position: '3' }],
          highlights: [{ elementId: '2', color: '#3b82f6' }]
        },
        {
          description: 'Reverse pointer direction: redirect curr.next (Node 2) to point to prev (Node 1).',
          pointers: [{ name: 'curr', position: '2' }, { name: 'prev', position: '1' }, { name: 'temp', position: '3' }],
          dataChanges: [{ path: 'nodes.1.next', newValue: '1' }],
          highlights: [{ elementId: '2', color: '#ef4444' }]
        },
        {
          description: 'Advance prev pointer: prev = curr (Node 2).',
          pointers: [{ name: 'curr', position: '2' }, { name: 'prev', position: '2' }, { name: 'temp', position: '3' }],
          highlights: [{ elementId: '2', color: '#ef4444' }]
        },
        {
          description: 'Advance curr pointer: curr = temp (Node 3).',
          pointers: [{ name: 'curr', position: '3' }, { name: 'prev', position: '2' }],
          highlights: [{ elementId: '3', color: '#3b82f6' }]
        },
        {
          description: 'Save next node: temp = curr.next (null).',
          pointers: [{ name: 'curr', position: '3' }, { name: 'prev', position: '2' }, { name: 'temp', position: null }],
          highlights: [{ elementId: '3', color: '#3b82f6' }]
        },
        {
          description: 'Reverse pointer direction: redirect curr.next (Node 3) to point to prev (Node 2).',
          pointers: [{ name: 'curr', position: '3' }, { name: 'prev', position: '2' }, { name: 'temp', position: null }],
          dataChanges: [{ path: 'nodes.2.next', newValue: '2' }],
          highlights: [{ elementId: '3', color: '#ef4444' }]
        },
        {
          description: 'Advance prev pointer: prev = curr (Node 3).',
          pointers: [{ name: 'curr', position: '3' }, { name: 'prev', position: '3' }],
          highlights: [{ elementId: '3', color: '#ef4444' }]
        },
        {
          description: 'Advance curr pointer: curr = temp (null). Iteration finishes. Return prev (Node 3) as new head.',
          pointers: [{ name: 'curr', position: null }, { name: 'prev', position: '3' }],
          highlights: [{ elementId: '3', color: '#22c55e' }, { elementId: '2', color: '#22c55e' }, { elementId: '1', color: '#22c55e' }]
        }
      ]
    }
  },
  {
    problemNumber: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    topics: ['Array', 'Hash Table'],
    filePath: 'solutions/0001-two-sum.java',
    githubSha: 'e39a38c82361b2390a36e522ff611623910c8129',
    lastSyncedAt: new Date(),
    starred: false,
    notes: '### Approach\n\nBrute-force loop or hash map tracking target differences.\n\n### Complexity\n- **Time Complexity:** $O(N)$ with HashMap search, $O(N^2)$ brute force.\n- **Space Complexity:** $O(N)$ for hash storage.',
    sourceCode: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[i] + nums[j] == target) {
                    return new int[] { i, j };
                }
            }
        }
        return new int[] {};
    }
}`,
    visualizationConfig: {
      type: 'array',
      initialState: {
        array: [2, 7, 11, 15],
        target: 9
      },
      steps: [
        {
          description: 'Start nested scan. Index i = 0 (value 2). Complement required: 9 - 2 = 7.',
          pointers: [{ name: 'i', position: 0 }],
          highlights: [{ elementId: 0, color: '#3b82f6' }]
        },
        {
          description: 'Launch internal scan. Index j = 1 (value 7). Check if 2 + 7 == 9.',
          pointers: [{ name: 'i', position: 0 }, { name: 'j', position: 1 }],
          highlights: [{ elementId: 0, color: '#3b82f6' }, { elementId: 1, color: '#3b82f6' }]
        },
        {
          description: 'Complement matched! 2 + 7 = 9. Return indices [0, 1].',
          pointers: [{ name: 'i', position: 0 }, { name: 'j', position: 1 }],
          highlights: [{ elementId: 0, color: '#22c55e' }, { elementId: 1, color: '#22c55e' }]
        }
      ]
    }
  },
  {
    problemNumber: 94,
    title: 'Binary Tree Inorder Traversal',
    difficulty: 'Easy',
    topics: ['Tree', 'Binary Tree', 'Depth-First Search'],
    filePath: 'solutions/0094-binary-tree-inorder-traversal.java',
    githubSha: 'f87a38c82361b2390a36e522ff611623910c8141',
    lastSyncedAt: new Date(),
    starred: true,
    notes: '### Inorder Traversal\n\nVisit Left Subtree, then Self, then Right Subtree.\n\n### Complexity\n- **Time Complexity:** $O(N)$ to visit every node.\n- **Space Complexity:** $O(H)$ recursion stack depth.',
    sourceCode: `/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode() {}
 *     TreeNode(int val) { this.val = val; }
 *     TreeNode(int val, TreeNode left, TreeNode right) {
 *         this.val = val;
 *         this.left = left;
 *         this.right = right;
 *     }
 * }
 */
class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        helper(root, res);
        return res;
    }

    private void helper(TreeNode root, List<Integer> res) {
        if (root != null) {
            helper(root.left, res);
            res.add(root.val);
            helper(root.right, res);
        }
    }
}`,
    visualizationConfig: {
      type: 'tree',
      initialState: {
        rootId: '1',
        nodes: [
          { id: '1', val: 2, left: '2', right: '3' },
          { id: '2', val: 1, left: null, right: null },
          { id: '3', val: 3, left: null, right: null }
        ],
        stack: []
      },
      steps: [
        {
          description: 'Call helper(root) on node 2.',
          pointers: [{ name: 'node', position: '1' }],
          highlights: [{ elementId: '1', color: '#3b82f6' }],
          dataChanges: [{ path: 'stack', newValue: ['helper(2)'] }]
        },
        {
          description: 'Recurse left: call helper(node.left) on node 1.',
          pointers: [{ name: 'node', position: '2' }],
          highlights: [{ elementId: '2', color: '#3b82f6' }],
          dataChanges: [{ path: 'stack', newValue: ['helper(2)', 'helper(1)'] }]
        },
        {
          description: 'Node 1 has no left child. Return from null left recursion.',
          pointers: [{ name: 'node', position: '2' }],
          dataChanges: [{ path: 'stack', newValue: ['helper(2)', 'helper(1)'] }]
        },
        {
          description: 'Visit Node 1. Add value to results. Pop recursion stack.',
          pointers: [{ name: 'node', position: '2' }],
          highlights: [{ elementId: '2', color: '#22c55e' }],
          dataChanges: [{ path: 'stack', newValue: ['helper(2)'] }]
        },
        {
          description: 'Node 1 has no right child. Return helper(1) fully. Control returns to parent helper(2).',
          pointers: [{ name: 'node', position: '1' }],
          dataChanges: [{ path: 'stack', newValue: ['helper(2)'] }]
        },
        {
          description: 'Visit Node 2 (root). Add value to results. Pop recursion stack.',
          pointers: [{ name: 'node', position: '1' }],
          highlights: [{ elementId: '1', color: '#22c55e' }, { elementId: '2', color: '#22c55e' }],
          dataChanges: [{ path: 'stack', newValue: [] }]
        },
        {
          description: 'Recurse right: call helper(node.right) on node 3.',
          pointers: [{ name: 'node', position: '3' }],
          highlights: [{ elementId: '3', color: '#3b82f6' }],
          dataChanges: [{ path: 'stack', newValue: ['helper(3)'] }]
        },
        {
          description: 'Node 3 has no left child. Return from null left recursion.',
          pointers: [{ name: 'node', position: '3' }],
        },
        {
          description: 'Visit Node 3. Add value to results. Pop recursion stack.',
          pointers: [{ name: 'node', position: '3' }],
          highlights: [{ elementId: '3', color: '#22c55e' }, { elementId: '1', color: '#22c55e' }, { elementId: '2', color: '#22c55e' }],
          dataChanges: [{ path: 'stack', newValue: [] }]
        },
        {
          description: 'Node 3 has no right child. Return helper(3). Inorder Traversal fully completed! Order: [1, 2, 3].',
          pointers: []
        }
      ]
    }
  }
];

const seedDatabase = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to database.');

    // Clear old records
    console.log('Clearing collection entries...');
    await Problem.deleteMany({});
    await CustomList.deleteMany({});
    await SyncLog.deleteMany({});
    console.log('Collections cleared.');

    // Seed problems
    console.log('Seeding problem entries...');
    const insertedProblems = await Problem.insertMany(seedProblems);
    console.log(`Inserted ${insertedProblems.length} seed problems.`);

    // Seed list
    console.log('Seeding custom list entries...');
    const interviewPrepList = new CustomList({
      name: 'Interview Prep',
      description: 'Important fundamental problems for coding interviews.',
      problemIds: insertedProblems.map((p) => p._id),
      order: [0, 1, 2],
    });
    await interviewPrepList.save();
    console.log(`Created Custom List: "${interviewPrepList.name}".`);

    // Sync references on problems
    for (const p of insertedProblems) {
      p.customLists.push(interviewPrepList._id as any);
      await p.save();
    }
    console.log('Linked problems back to custom list.');

    // Seed a SyncLog
    const seedSyncLog = new SyncLog({
      status: 'success',
      problemsAdded: insertedProblems.length,
      problemsUpdated: 0,
      syncErrors: [],
      startedAt: new Date(Date.now() - 5000),
      completedAt: new Date(),
    });
    await seedSyncLog.save();
    console.log('Created database sync log entry.');

    console.log('Database seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding database failed:', error);
    process.exit(1);
  }
};

seedDatabase();
