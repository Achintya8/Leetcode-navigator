const API_BASE = '/api';

export const fetchProblems = async (params: {
  search?: string;
  difficulty?: string[];
  topics?: string[];
  starred?: boolean;
  sortBy?: string;
  cursor?: number | null;
}) => {
  const query = new URLSearchParams();
  if (params.search) query.append('search', params.search);
  if (params.difficulty && params.difficulty.length > 0) {
    query.append('difficulty', params.difficulty.join(','));
  }
  if (params.topics && params.topics.length > 0) {
    query.append('topics', params.topics.join(','));
  }
  if (params.starred) query.append('starred', 'true');
  if (params.sortBy) query.append('sortBy', params.sortBy);
  if (params.cursor) query.append('cursor', String(params.cursor));

  const res = await fetch(`${API_BASE}/problems?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch problems');
  return res.json();
};

export const fetchProblemById = async (id: string) => {
  const res = await fetch(`${API_BASE}/problems/${id}`);
  if (!res.ok) throw new Error('Failed to fetch problem details');
  return res.json();
};

export const toggleStarProblem = async (id: string) => {
  const res = await fetch(`${API_BASE}/problems/${id}/star`, {
    method: 'PUT',
  });
  if (!res.ok) throw new Error('Failed to toggle star');
  return res.json();
};

export const saveProblemNotes = async (id: string, notes: string) => {
  const res = await fetch(`${API_BASE}/problems/${id}/notes`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ notes }),
  });
  if (!res.ok) throw new Error('Failed to save notes');
  return res.json();
};

export const fetchCustomLists = async () => {
  const res = await fetch(`${API_BASE}/lists`);
  if (!res.ok) throw new Error('Failed to fetch custom lists');
  return res.json();
};

export const createCustomList = async (name: string, description?: string) => {
  const res = await fetch(`${API_BASE}/lists`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Failed to create list');
  }
  return res.json();
};

export const deleteCustomList = async (id: string) => {
  const res = await fetch(`${API_BASE}/lists/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete list');
  return res.json();
};

export const updateCustomList = async (
  id: string,
  payload: { name?: string; description?: string; problemIds?: string[]; order?: number[] }
) => {
  const res = await fetch(`${API_BASE}/lists/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update list');
  return res.json();
};

export const triggerSync = async () => {
  const res = await fetch(`${API_BASE}/sync`, { method: 'POST' });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to trigger sync');
  }
  return res.json();
};

export const fetchSyncStatus = async () => {
  const res = await fetch(`${API_BASE}/sync/status`);
  if (!res.ok) throw new Error('Failed to fetch sync status');
  return res.json();
};
