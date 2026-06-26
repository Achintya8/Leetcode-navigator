import { Router, Request, Response } from 'express';
import { CustomList } from '../models/CustomList';
import { Problem } from '../models/Problem';

export const listsRouter = Router();

// GET /api/lists
listsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const lists = await CustomList.find().populate({
      path: 'problemIds',
      select: 'problemNumber title difficulty topics starred',
    });
    res.json(lists);
  } catch (error: any) {
    console.error('Error fetching lists:', error);
    res.status(500).json({ error: 'Failed to fetch custom lists' });
  }
});

// POST /api/lists
listsRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'List name is required' });
    }

    const newList = new CustomList({
      name,
      description: description || '',
      problemIds: [],
      order: [],
    });

    await newList.save();
    res.status(201).json(newList);
  } catch (error: any) {
    console.error('Error creating custom list:', error);
    if (error.code === 11000) {
      return res.status(400).json({ error: 'A list with this name already exists' });
    }
    res.status(500).json({ error: 'Failed to create list' });
  }
});

// PUT /api/lists/:id (Update list description, add/remove/reorder problems)
listsRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const { name, description, problemIds, order } = req.body;

    const list = await CustomList.findById(req.params.id);
    if (!list) {
      return res.status(404).json({ error: 'List not found' });
    }

    if (name !== undefined) list.name = name;
    if (description !== undefined) list.description = description;
    
    if (problemIds !== undefined) {
      list.problemIds = problemIds;
      // If updating problem list reference links, sync the problem objects as well
      await Problem.updateMany(
        { customLists: list._id },
        { $pull: { customLists: list._id } }
      );
      await Problem.updateMany(
        { _id: { $in: problemIds } },
        { $addToSet: { customLists: list._id } }
      );
    }
    
    if (order !== undefined) list.order = order;

    await list.save();

    const populated = await list.populate({
      path: 'problemIds',
      select: 'problemNumber title difficulty topics starred',
    });

    res.json(populated);
  } catch (error: any) {
    console.error('Error updating custom list:', error);
    res.status(500).json({ error: 'Failed to update list' });
  }
});

// DELETE /api/lists/:id
listsRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const listId = req.params.id;
    const list = await CustomList.findById(listId);
    if (!list) {
      return res.status(404).json({ error: 'List not found' });
    }

    // Remove reference from all problems in list
    await Problem.updateMany(
      { customLists: listId },
      { $pull: { customLists: listId } }
    );

    await CustomList.findByIdAndDelete(listId);

    res.json({ message: 'List deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting custom list:', error);
    res.status(500).json({ error: 'Failed to delete list' });
  }
});
