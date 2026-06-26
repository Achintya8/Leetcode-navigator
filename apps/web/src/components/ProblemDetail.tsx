import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toggleStarProblem, updateCustomList, fetchCustomLists } from '../lib/api';
import { NotesEditor } from './NotesEditor';
import { Visualizer } from '@leetcode-navigator/visualization-engine';
import Editor from '@monaco-editor/react';
import {
  X,
  Star,
  Copy,
  ExternalLink,
  Code,
  Play,
  FileText,
  List,
  Check,
  Plus,
} from 'lucide-react';
import { IProblem } from '@leetcode-navigator/shared-types';

interface ProblemDetailProps {
  problem: IProblem;
  onClose: () => void;
}

export const ProblemDetail = ({ problem, onClose }: ProblemDetailProps) => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'code' | 'visualization' | 'notes'>('code');
  const [copied, setCopied] = useState(false);
  const [isListMenuOpen, setIsListMenuOpen] = useState(false);

  // Queries for custom lists
  const { data: customLists = [], refetch: refetchLists } = useQuery({
    queryKey: ['customLists'],
    queryFn: fetchCustomLists,
  });

  // Mutators for starring
  const starMutation = useMutation({
    mutationFn: () => toggleStarProblem(problem._id),
    onSuccess: (data) => {
      problem.starred = data.starred;
      queryClient.invalidateQueries({ queryKey: ['problems'] });
    },
  });

  // Mutators for adding to lists
  const toggleListMutation = useMutation({
    mutationFn: ({ listId, problemIds }: { listId: string; problemIds: string[] }) =>
      updateCustomList(listId, { problemIds }),
    onSuccess: () => {
      refetchLists();
      queryClient.invalidateQueries({ queryKey: ['problems'] });
    },
  });

  // Keyboard Shortcuts: 's' to star, 'n' to notes tab, 'v' to viz, 'c' to code
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return; // Ignore shortcuts in input fields
      }

      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        starMutation.mutate();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setActiveTab('notes');
      } else if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        setActiveTab('visualization');
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setActiveTab('code');
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [problem._id, onClose, starMutation]);

  // Track recently viewed in localStorage
  useEffect(() => {
    try {
      const stored: string[] = JSON.parse(localStorage.getItem('recently_viewed') || '[]');
      const updated = [problem._id, ...stored.filter((id) => id !== problem._id)].slice(0, 10);
      localStorage.setItem('recently_viewed', JSON.stringify(updated));
      // Dispatch event to trigger state reload in ProgressCharts
      window.dispatchEvent(new Event('recently_viewed_updated'));
    } catch (err) {
      console.error(err);
    }
  }, [problem._id]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(problem.sourceCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleListToggle = (list: any) => {
    const isAlreadyIn = list.problemIds.some((p: any) => p._id === problem._id);
    const updatedIds = isAlreadyIn
      ? list.problemIds.filter((p: any) => p._id !== problem._id).map((p: any) => p._id)
      : [...list.problemIds.map((p: any) => p._id), problem._id];

    toggleListMutation.mutate({ listId: list._id, problemIds: updatedIds });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Medium': return 'bg-amber-50 text-amber-700 border-amber-250';
      case 'Hard': return 'bg-red-50 text-red-700 border-red-250';
      default: return 'bg-zinc-50 text-zinc-600 border-zinc-200';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-zinc-200 rounded-xl shadow-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-250 select-none">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-zinc-50/50">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 border rounded-full text-[10px] font-bold ${getDifficultyColor(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
              <span className="text-[10px] font-bold text-zinc-400 font-mono">
                #{problem.problemNumber}
              </span>
            </div>
            <h2 className="text-base font-bold text-zinc-900 leading-tight">
              {problem.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Star Solution */}
            <button
              onClick={() => starMutation.mutate()}
              className={`p-2 border rounded-md hover:bg-zinc-100 transition-colors ${
                problem.starred ? 'bg-amber-50 border-amber-200 text-amber-600' : 'border-zinc-200 text-zinc-500'
              }`}
              title="Star Solution (Press 's')"
            >
              <Star className={`w-4 h-4 ${problem.starred ? 'fill-current' : ''}`} />
            </button>

            {/* Custom Lists Association Menu */}
            <div className="relative">
              <button
                onClick={() => setIsListMenuOpen(!isListMenuOpen)}
                className={`p-2 border border-zinc-200 rounded-md hover:bg-zinc-100 text-zinc-500 transition-colors flex items-center gap-1.5 ${
                  isListMenuOpen ? 'bg-zinc-100' : ''
                }`}
                title="Add to Custom List"
              >
                <List className="w-4 h-4" />
                <span className="text-xs font-semibold">Lists</span>
              </button>

              {isListMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-56 bg-white border border-zinc-200 rounded-lg shadow-lg py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <h4 className="px-3 py-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                    Select Lists
                  </h4>
                  {customLists.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-zinc-400 italic">No lists created.</p>
                  ) : (
                    customLists.map((list: any) => {
                      const hasProblem = list.problemIds.some((p: any) => p._id === problem._id);
                      return (
                        <button
                          key={list._id}
                          onClick={() => handleListToggle(list)}
                          className="w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-zinc-50 flex items-center justify-between text-zinc-700 transition-colors"
                        >
                          <span className="truncate">{list.name}</span>
                          {hasProblem && <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 border border-zinc-200 hover:border-zinc-300 text-zinc-500 hover:text-zinc-950 rounded-md hover:bg-zinc-50 transition-colors ml-2"
              title="Close Panel (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Controls Bar */}
        <div className="flex justify-between items-center px-6 border-b border-zinc-200 bg-zinc-50/20">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('code')}
              className={`py-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all ${
                activeTab === 'code'
                  ? 'border-zinc-900 text-zinc-900'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Code className="w-4 h-4" /> Code Viewer <kbd className="text-[10px] font-normal text-zinc-400 ml-0.5 bg-zinc-100 border px-1 rounded">C</kbd>
            </button>
            <button
              onClick={() => setActiveTab('visualization')}
              className={`py-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all ${
                activeTab === 'visualization'
                  ? 'border-zinc-900 text-zinc-900'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Play className="w-4 h-4" /> Visualizer <kbd className="text-[10px] font-normal text-zinc-400 ml-0.5 bg-zinc-100 border px-1 rounded">V</kbd>
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`py-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all ${
                activeTab === 'notes'
                  ? 'border-zinc-900 text-zinc-900'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <FileText className="w-4 h-4" /> Revision Notes <kbd className="text-[10px] font-normal text-zinc-400 ml-0.5 bg-zinc-100 border px-1 rounded">N</kbd>
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleCopyCode}
              className="py-1.5 px-3 border border-zinc-200 rounded text-xs font-semibold hover:bg-zinc-50 text-zinc-600 transition-colors flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          </div>
        </div>

        {/* Tab Canvas Area */}
        <div className="flex-1 overflow-hidden p-6 bg-zinc-50/30 flex flex-col">
          {activeTab === 'code' && (
            <div className="border border-zinc-200 rounded-lg overflow-hidden flex-1 bg-white select-text">
              <Editor
                height="100%"
                defaultLanguage="java"
                theme="vs-light"
                value={problem.sourceCode}
                loading={<div className="h-full w-full flex items-center justify-center text-xs text-zinc-400">Loading code editor...</div>}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 12,
                  fontFamily: 'JetBrains Mono',
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                  folding: true,
                  automaticLayout: true,
                }}
              />
            </div>
          )}

          {activeTab === 'visualization' && (
            <div className="flex-1 overflow-y-auto flex flex-col justify-center">
              {problem.visualizationConfig ? (
                <Visualizer config={problem.visualizationConfig} />
              ) : (
                <div className="text-center py-10 bg-white border border-zinc-250 rounded-lg p-6 flex flex-col items-center justify-center gap-2">
                  <Play className="w-8 h-8 text-zinc-400" />
                  <p className="text-sm font-semibold text-zinc-700">No visualization available</p>
                  <p className="text-xs text-zinc-400">You can sync from the repository to load configurations.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="flex-1 overflow-hidden">
              <NotesEditor problemId={problem._id} initialNotes={problem.notes} />
            </div>
          )}
        </div>

        {/* Footer Meta Panel */}
        <div className="bg-zinc-50 border-t border-zinc-200 px-6 py-3 text-[10px] text-zinc-400 font-semibold flex justify-between select-none">
          <span>Synced: {new Date(problem.lastSyncedAt).toLocaleString()}</span>
          <span>Topics: {problem.topics.join(', ') || 'None'}</span>
        </div>

      </div>
    </div>
  );
};
