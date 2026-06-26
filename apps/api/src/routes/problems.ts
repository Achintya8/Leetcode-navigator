import { Router, Request, Response } from 'express';
import { Problem } from '../models/Problem';

export const problemsRouter = Router();

// GET /api/problems (with filters, sorting, cursor-based pagination)
problemsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { search, difficulty, topics, starred, sortBy, cursor } = req.query;
    const limit = 50;

    const query: any = {};

    // 1. Search filter (fuzzy match on title, number, or topics)
    if (search) {
      const searchRegex = new RegExp(String(search), 'i');
      const searchNum = parseInt(String(search), 10);
      if (!isNaN(searchNum)) {
        query.$or = [
          { problemNumber: searchNum },
          { title: searchRegex },
          { topics: searchRegex },
        ];
      } else {
        query.$or = [
          { title: searchRegex },
          { topics: searchRegex },
        ];
      }
    }

    // 2. Difficulty filters
    if (difficulty) {
      const diffList = String(difficulty).split(',');
      query.difficulty = { $in: diffList };
    }

    // 3. Topics filters (match all selected topics)
    if (topics) {
      const topicList = String(topics).split(',');
      query.topics = { $all: topicList };
    }

    // 4. Starred filter
    if (starred === 'true') {
      query.starred = true;
    }

    // 5. Cursor-based pagination (using problemNumber as standard sort key cursor)
    // Sorting defaults to problemNumber asc unless otherwise specified
    let sortObj: any = { problemNumber: 1 };
    
    if (sortBy === 'difficulty') {
      // Sort by difficulty (we order by text matching for simplicity, or double sort with number)
      sortObj = { difficulty: 1, problemNumber: 1 };
    } else if (sortBy === 'lastSynced') {
      sortObj = { lastSyncedAt: -1, problemNumber: 1 };
    } else if (sortBy === 'recentlyViewed') {
      sortObj = { updatedAt: -1, problemNumber: 1 };
    } else if (sortBy === 'number-desc') {
      sortObj = { problemNumber: -1 };
    }

    // If sorting by number asc (default) and cursor is provided
    if (sortBy === undefined || sortBy === 'number' || sortBy === 'number-asc') {
      sortObj = { problemNumber: 1 };
      if (cursor) {
        query.problemNumber = { $gt: Number(cursor) };
      }
    } else if (sortBy === 'number-desc') {
      if (cursor) {
        query.problemNumber = { $lt: Number(cursor) };
      }
    }

    // Retrieve limit + 1 items to determine if another page exists
    const problems = await Problem.find(query)
      .sort(sortObj)
      .limit(limit + 1);

    const hasNextPage = problems.length > limit;
    if (hasNextPage) {
      problems.pop();
    }

    // Determine next cursor value
    let nextCursor: any = null;
    if (problems.length > 0) {
      nextCursor = problems[problems.length - 1].problemNumber;
    }

    res.json({
      problems,
      nextCursor,
      hasNextPage,
    });
  } catch (error: any) {
    console.error('Error fetching problems:', error);
    res.status(500).json({ error: 'Failed to fetch problems' });
  }
});

// GET /api/problems/:id
problemsRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const problem = await Problem.findById(req.params.id);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }
    res.json(problem);
  } catch (error: any) {
    console.error('Error fetching problem detail:', error);
    res.status(500).json({ error: 'Failed to fetch problem details' });
  }
});

// PUT /api/problems/:id/star
problemsRouter.put('/:id/star', async (req: Request, res: Response) => {
  try {
    const problem = await Problem.findById(req.params.id);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    problem.starred = !problem.starred;
    await problem.save();

    res.json({ starred: problem.starred, message: problem.starred ? 'Starred' : 'Unstarred' });
  } catch (error: any) {
    console.error('Error starring problem:', error);
    res.status(500).json({ error: 'Failed to update star state' });
  }
});

// PUT /api/problems/:id/notes (Update markdown notes)
problemsRouter.put('/:id/notes', async (req: Request, res: Response) => {
  try {
    const { notes } = req.body;
    
    const problem = await Problem.findById(req.params.id);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    problem.notes = notes ?? '';
    await problem.save();

    res.json({ notes: problem.notes, message: 'Notes saved successfully' });
  } catch (error: any) {
    console.error('Error saving notes:', error);
    res.status(500).json({ error: 'Failed to save notes' });
  }
});
