import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useStore } from '../stores/useStore';
import {
  fetchCustomLists,
  createCustomList,
  deleteCustomList,
  fetchSyncStatus,
  triggerSync,
} from '../lib/api';
import {
  Search,
  Filter,
  Star,
  ListPlus,
  Trash2,
  Download,
  RefreshCw,
  FolderOpen,
  X,
  Plus,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const STANDARD_TOPICS = [
  'Array',
  'Linked List',
  'Tree',
  'Binary Tree',
  'Graph',
  'Depth-First Search',
  'Breadth-First Search',
  'Dynamic Programming',
  'Two Pointers',
  'Sliding Window',
  'Hash Table',
  'String',
  'Recursion',
];

export const Sidebar: React.FC = () => {
  const queryClient = useQueryClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Store States
  const {
    search,
    selectedDifficulty,
    selectedTopics,
    starredOnly,
    sortBy,
    selectedListId,
    setSearch,
    toggleDifficulty,
    toggleTopic,
    setStarredOnly,
    setSortBy,
    setSelectedListId,
    resetFilters,
  } = useStore();

  // Create List Form State
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListDesc, setNewListDesc] = useState('');
  const [listError, setListError] = useState('');

  // Queries & Mutations
  const { data: customLists = [], refetch: refetchLists } = useQuery({
    queryKey: ['customLists'],
    queryFn: fetchCustomLists,
  });

  const { data: syncStatus, refetch: refetchSync } = useQuery({
    queryKey: ['syncStatus'],
    queryFn: fetchSyncStatus,
    refetchInterval: (query) => {
      // Poll every 3 seconds if active sync is running
      return query.state.data?.isSyncing ? 3000 : false;
    },
  });

  const createListMutation = useMutation({
    mutationFn: () => createCustomList(newListName, newListDesc),
    onSuccess: () => {
      refetchLists();
      setIsCreatingList(false);
      setNewListName('');
      setNewListDesc('');
      setListError('');
    },
    onError: (err: any) => {
      setListError(err.message || 'Failed to create list');
    },
  });

  const deleteListMutation = useMutation({
    mutationFn: deleteCustomList,
    onSuccess: (_, listId) => {
      refetchLists();
      if (selectedListId === listId) {
        setSelectedListId(null);
      }
    },
  });

  const syncMutation = useMutation({
    mutationFn: triggerSync,
    onSuccess: () => {
      refetchSync();
    },
  });

  // Hotkey "/" for search focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCreateListSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) {
      setListError('List name is required');
      return;
    }
    createListMutation.mutate();
  };

  // Export List Helpers
  const exportListMarkdown = (list: any) => {
    let content = `# Custom List: ${list.name}\n\n`;
    if (list.description) content += `*${list.description}*\n\n`;
    
    content += `| Problem # | Title | Difficulty | Topics | Starred |\n`;
    content += `|---|---|---|---|---|\n`;
    list.problemIds.forEach((p: any) => {
      content += `| ${p.problemNumber} | ${p.title} | ${p.difficulty} | ${p.topics.join(', ')} | ${p.starred ? '★' : ''} |\n`;
    });

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${list.name.toLowerCase().replace(/\s+/g, '-')}-list.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportListJson = (list: any) => {
    const data = JSON.stringify(list, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${list.name.toLowerCase().replace(/\s+/g, '-')}-list.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeSyncing = syncMutation.isPending || syncStatus?.isSyncing;

  return (
    <aside className="w-full md:w-[290px] md:min-h-screen bg-white border-r border-zinc-200 p-5 flex flex-col gap-6 select-none flex-shrink-0">
      {/* App Logo */}
      <div className="flex items-center gap-2 border-b border-zinc-100 pb-4">
        <div className="bg-zinc-900 text-white p-2 rounded-lg">
          <FolderOpen className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-zinc-900">LeetCode Navigator</h1>
          <p className="text-[10px] text-zinc-400 font-semibold tracking-wide uppercase">Workspace Sync</p>
        </div>
      </div>

      {/* GitHub Sync Panel */}
      <div className="bg-zinc-50 border border-zinc-150 rounded-lg p-3.5 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">GitHub Pipeline</span>
          {activeSyncing && <RefreshCw className="w-3.5 h-3.5 animate-spin text-zinc-600" />}
        </div>

        <button
          onClick={() => syncMutation.mutate()}
          disabled={activeSyncing}
          className="w-full py-1.5 px-3 bg-zinc-900 text-white rounded-md text-xs font-semibold hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${activeSyncing ? 'animate-spin' : ''}`} />
          {activeSyncing ? 'Syncing...' : 'Sync Repository'}
        </button>

        {syncStatus?.lastSyncLog && (
          <div className="text-[10px] text-zinc-500 font-medium leading-relaxed mt-1 flex flex-col gap-0.5">
            <div className="flex justify-between">
              <span>Status:</span>
              <span className={`font-bold capitalize ${syncStatus.lastSyncLog.status === 'success' ? 'text-emerald-600' : 'text-red-500'}`}>
                {syncStatus.lastSyncLog.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Synced:</span>
              <span>
                {formatDistanceToNow(new Date(syncStatus.lastSyncLog.startedAt), { addSuffix: true })}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Imported:</span>
              <span>
                +{syncStatus.lastSyncLog.problemsAdded} added / {syncStatus.lastSyncLog.problemsUpdated} updated
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Search & Reset */}
      <div className="flex flex-col gap-2">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <input
            id="sidebar-search-input"
            ref={searchInputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problems... (Press '/')"
            className="w-full pl-9 pr-4 py-2 border border-zinc-200 rounded-md text-xs bg-zinc-50 hover:bg-zinc-100/50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-all font-medium placeholder-zinc-400"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Difficulty Toggles */}
      <div className="flex flex-col gap-2.5">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1">
          <Filter className="w-3 h-3" /> Difficulty
        </h3>
        <div className="flex gap-2">
          {['Easy', 'Medium', 'Hard'].map((diff) => {
            const isChecked = selectedDifficulty.includes(diff);
            let checkColors = 'border-zinc-200 text-zinc-600 hover:bg-zinc-50';
            if (isChecked) {
              if (diff === 'Easy') checkColors = 'bg-emerald-50 border-emerald-500 text-emerald-700';
              if (diff === 'Medium') checkColors = 'bg-amber-50 border-amber-500 text-amber-700';
              if (diff === 'Hard') checkColors = 'bg-red-50 border-red-500 text-red-700';
            }

            return (
              <button
                key={diff}
                onClick={() => toggleDifficulty(diff)}
                className={`flex-1 py-1.5 border rounded text-[11px] font-semibold transition-all ${checkColors}`}
              >
                {diff}
              </button>
            );
          })}
        </div>
      </div>

      {/* Topic Filter Matrix */}
      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Topics</h3>
        <div className="flex flex-wrap gap-1.5 max-h-[160px] overflow-y-auto pr-1">
          {STANDARD_TOPICS.map((topic) => {
            const isSelected = selectedTopics.includes(topic);
            return (
              <button
                key={topic}
                onClick={() => toggleTopic(topic)}
                className={`px-2 py-1 rounded text-[10px] font-semibold border transition-all ${
                  isSelected
                    ? 'bg-zinc-900 border-zinc-900 text-white shadow-sm'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:border-zinc-300'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sort Options */}
      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Sort By</h3>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full px-3 py-1.5 border border-zinc-200 rounded-md text-xs bg-zinc-50 hover:bg-zinc-100/50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-all font-medium text-zinc-700"
        >
          <option value="number">Problem Number (Asc)</option>
          <option value="number-desc">Problem Number (Desc)</option>
          <option value="difficulty">Difficulty</option>
          <option value="lastSynced">Recently Synced</option>
          <option value="recentlyViewed">Recently Visited</option>
        </select>
      </div>

      {/* Custom Lists Section */}
      <div className="flex flex-col gap-2 flex-grow overflow-y-auto pr-1">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Custom Lists</h3>
          <button
            onClick={() => setIsCreatingList(!isCreatingList)}
            className="p-1 hover:bg-zinc-100 rounded text-zinc-500 hover:text-zinc-900 transition-colors"
            title="Create Custom List"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Create List Form */}
        {isCreatingList && (
          <form onSubmit={handleCreateListSubmit} className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 flex flex-col gap-2">
            <input
              type="text"
              placeholder="List name..."
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              className="w-full px-2.5 py-1 border border-zinc-200 rounded text-xs bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900"
              autoFocus
            />
            <input
              type="text"
              placeholder="Description (optional)..."
              value={newListDesc}
              onChange={(e) => setNewListDesc(e.target.value)}
              className="w-full px-2.5 py-1 border border-zinc-200 rounded text-[11px] bg-white focus:outline-none"
            />
            {listError && <p className="text-[10px] text-red-500 font-medium">{listError}</p>}
            <div className="flex gap-1.5 justify-end mt-1">
              <button
                type="button"
                onClick={() => setIsCreatingList(false)}
                className="px-2 py-1 text-[10px] font-semibold text-zinc-500 hover:bg-zinc-150 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createListMutation.isPending}
                className="px-2.5 py-1 text-[10px] font-semibold bg-zinc-900 text-white rounded hover:bg-zinc-800"
              >
                Create
              </button>
            </div>
          </form>
        )}

        {/* Special Filter Targets */}
        <button
          onClick={() => {
            setSelectedListId(null);
            setStarredOnly(!starredOnly);
          }}
          className={`flex items-center justify-between w-full px-2.5 py-1.5 rounded text-xs font-semibold transition-all ${
            starredOnly
              ? 'bg-amber-50 text-amber-800 border-l-2 border-amber-500'
              : 'hover:bg-zinc-50 text-zinc-600'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Star className={`w-3.5 h-3.5 ${starredOnly ? 'fill-amber-500 stroke-amber-500' : 'text-zinc-400'}`} />
            Starred Solutions
          </span>
        </button>

        {/* Render Custom Lists */}
        {customLists.map((list: any) => {
          const isActive = selectedListId === list._id;
          return (
            <div
              key={list._id}
              className={`group flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-semibold border-l-2 transition-all ${
                isActive
                  ? 'bg-zinc-100 border-zinc-950 text-zinc-900'
                  : 'border-transparent hover:bg-zinc-50 text-zinc-600'
              }`}
            >
              <button
                onClick={() => setSelectedListId(list._id)}
                className="flex-1 text-left truncate flex items-center gap-1.5 mr-1"
                title={list.description}
              >
                <FolderOpen className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="truncate">{list.name}</span>
                <span className="text-[10px] font-mono text-zinc-400">({list.problemIds.length})</span>
              </button>

              {/* Action Buttons for Custom Lists (Visible on hover) */}
              <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 shrink-0 transition-opacity">
                {/* Export Dropdown / Buttons */}
                <button
                  onClick={() => exportListMarkdown(list)}
                  className="p-0.5 hover:bg-zinc-200 rounded text-zinc-500 hover:text-zinc-900"
                  title="Export Markdown"
                >
                  <Download className="w-3 h-3" />
                </button>
                <button
                  onClick={() => exportListJson(list)}
                  className="p-0.5 hover:bg-zinc-200 rounded text-zinc-500 hover:text-zinc-900 font-mono text-[9px]"
                  title="Export JSON"
                >
                  JS
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete "${list.name}"?`)) {
                      deleteListMutation.mutate(list._id);
                    }
                  }}
                  className="p-0.5 hover:bg-zinc-200 rounded text-zinc-500 hover:text-red-600"
                  title="Delete List"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reset Filter Button at Bottom */}
      <button
        onClick={resetFilters}
        className="w-full py-1.5 border border-zinc-200 hover:border-zinc-300 text-zinc-600 hover:text-zinc-950 rounded-md text-xs font-semibold transition-all mt-auto"
      >
        Clear All Filters
      </button>
    </aside>
  );
};
