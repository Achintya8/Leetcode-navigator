import { Octokit } from '@octokit/rest';
import dotenv from 'dotenv';
import { Problem } from '../models/Problem';
import { parseJavaFile } from './parserService';

dotenv.config();

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const OWNER = process.env.GITHUB_REPO_OWNER;
const REPO = process.env.GITHUB_REPO_NAME;
const BRANCH = process.env.GITHUB_BRANCH || 'main';

export interface SyncResult {
  added: number;
  updated: number;
  errors: string[];
}

export const syncGithubSubmissions = async (
  onProgress?: (progress: string) => void
): Promise<SyncResult> => {
  const result: SyncResult = {
    added: 0,
    updated: 0,
    errors: [],
  };

  if (!GITHUB_TOKEN || !OWNER || !REPO) {
    const errorMsg = 'Missing GitHub configurations in environment. Sync aborted.';
    console.error(errorMsg);
    result.errors.push(errorMsg);
    return result;
  }

  const octokit = new Octokit({
    auth: GITHUB_TOKEN,
  });

  try {
    if (onProgress) onProgress(`Starting sync for ${OWNER}/${REPO} on branch ${BRANCH}...`);

    // 1. Get branch commit SHA
    const { data: refData } = await octokit.git.getRef({
      owner: OWNER,
      repo: REPO,
      ref: `heads/${BRANCH}`,
    });
    const commitSha = refData.object.sha;

    // 2. Get recursive repository tree
    const { data: treeData } = await octokit.git.getTree({
      owner: OWNER,
      repo: REPO,
      tree_sha: commitSha,
      recursive: 'true',
    });

    if (!treeData.tree || treeData.tree.length === 0) {
      if (onProgress) onProgress('No files found in the repository.');
      return result;
    }

    // Filter for Java files
    const javaFiles = treeData.tree.filter(
      (item) => item.path && item.path.endsWith('.java') && item.type === 'blob'
    );

    if (onProgress) onProgress(`Found ${javaFiles.length} Java files in repo. Checking for updates...`);

    const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    // 3. Process files
    for (const file of javaFiles) {
      const filePath = file.path!;
      const fileSha = file.sha!;

      try {
        // Check if file is already synced by path
        let existingProblem = await Problem.findOne({ filePath });

        if (existingProblem && existingProblem.githubSha === fileSha) {
          // File is unchanged, skip download
          continue;
        }

        // Space out calls slightly (150ms delay) to avoid hitting GitHub API abuse limits
        await sleep(150);

        if (onProgress) onProgress(`Downloading ${filePath}...`);
        const { data: blobData } = await octokit.git.getBlob({
          owner: OWNER,
          repo: REPO,
          file_sha: fileSha,
        });

        // Decode Base64 content
        const fileContent = Buffer.from(blobData.content, 'base64').toString('utf-8');

        // Parse problem metadata and code
        const parsed = parseJavaFile(fileContent, filePath);

        // If not found by path, check if another problem already exists with the same number (e.g. seed data)
        if (!existingProblem) {
          existingProblem = await Problem.findOne({ problemNumber: parsed.problemNumber });
        }

        if (existingProblem) {
          // Update problem (retain custom lists, notes, and stars, but update fields)
          existingProblem.title = parsed.title;
          existingProblem.problemNumber = parsed.problemNumber;
          existingProblem.difficulty = parsed.difficulty;
          existingProblem.topics = parsed.topics;
          existingProblem.sourceCode = parsed.sourceCode;
          existingProblem.filePath = filePath; // update path in case it changed or was seed data
          existingProblem.githubSha = fileSha;
          existingProblem.lastSyncedAt = new Date();

          // Only overwrite visualizationConfig if the parsed version is explicitly generated,
          // or if the problem has no existing custom config
          if (!existingProblem.visualizationConfig) {
            existingProblem.visualizationConfig = parsed.visualizationConfig;
          }

          await existingProblem.save();
          result.updated++;
          if (onProgress) onProgress(`Updated problem #${parsed.problemNumber}: ${parsed.title}`);
        } else {
          // Create new problem
          const newProblem = new Problem({
            problemNumber: parsed.problemNumber,
            title: parsed.title,
            difficulty: parsed.difficulty,
            topics: parsed.topics,
            sourceCode: parsed.sourceCode,
            filePath: filePath,
            githubSha: fileSha,
            lastSyncedAt: new Date(),
            starred: false,
            notes: '',
            customLists: [],
            visualizationConfig: parsed.visualizationConfig,
          });

          await newProblem.save();
          result.added++;
          if (onProgress) onProgress(`Added problem #${parsed.problemNumber}: ${parsed.title}`);
        }
      } catch (fileError: any) {
        const errorMsg = `Error syncing file ${filePath}: ${fileError.message}`;
        console.error(errorMsg);
        result.errors.push(errorMsg);
      }
    }

    if (onProgress) onProgress(`Sync complete. Added: ${result.added}, Updated: ${result.updated}, Errors: ${result.errors.length}`);
  } catch (error: any) {
    const errorMsg = `GitHub Sync failed: ${error.message}`;
    console.error(errorMsg);
    result.errors.push(errorMsg);
  }

  return result;
};
