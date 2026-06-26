import React, { useState, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { saveProblemNotes } from '../lib/api';
import { Bold, List, Code, Save, Eye, Edit2 } from 'lucide-react';

interface NotesEditorProps {
  problemId: string;
  initialNotes: string;
}

export const NotesEditor = ({ problemId, initialNotes }: NotesEditorProps) => {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState(initialNotes);
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'dirty'>('saved');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync state if problem changes
  useEffect(() => {
    setNotes(initialNotes);
    setSaveStatus('saved');
  }, [problemId, initialNotes]);

  const saveMutation = useMutation({
    mutationFn: (notesContent: string) => saveProblemNotes(problemId, notesContent),
    onSuccess: (data) => {
      setSaveStatus('saved');
      setLastSaved(new Date());
      // Invalidate detail queries to keep it synchronized
      queryClient.invalidateQueries({ queryKey: ['problem', problemId] });
      queryClient.invalidateQueries({ queryKey: ['problems'] });
    },
    onError: () => {
      setSaveStatus('dirty');
      alert('Failed to auto-save notes.');
    },
  });

  // Debounced auto-save triggers after 1 second of typing silence
  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setNotes(val);
    setSaveStatus('dirty');

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setSaveStatus('saving');
    timerRef.current = setTimeout(() => {
      saveMutation.mutate(val);
    }, 1000);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Markdown Formatting Insertion Utility
  const insertFormatting = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    
    const selection = text.substring(start, end);
    const replacement = prefix + selection + suffix;
    
    const nextVal = text.substring(0, start) + replacement + text.substring(end);
    setNotes(nextVal);
    setSaveStatus('dirty');
    
    // Auto save immediately for button inserts
    if (timerRef.current) clearTimeout(timerRef.current);
    saveMutation.mutate(nextVal);

    // Refocus and select
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selection.length);
    }, 50);
  };

  // Extremely basic markdown compiler fallback
  const renderMarkdownHtml = (md: string) => {
    if (!md.trim()) return '<p class="text-zinc-400 italic">No notes. Start typing to write notes!</p>';

    // Escape HTML tag tags
    let html = md
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Headings
    html = html.replace(/^### (.*$)/gim, '<h4 class="text-sm font-bold text-zinc-800 mt-4 mb-2">$1</h4>');
    html = html.replace(/^## (.*$)/gim, '<h3 class="text-base font-bold text-zinc-950 mt-4 mb-2 border-b border-zinc-100 pb-1">$1</h3>');
    html = html.replace(/^# (.*$)/gim, '<h2 class="text-lg font-bold text-zinc-950 mt-4 mb-2">$1</h2>');

    // Code Blocks
    html = html.replace(/```([\s\S]*?)```/gim, '<pre class="bg-zinc-900 text-zinc-100 p-3 rounded-md font-mono text-xs my-3 overflow-x-auto select-text">$1</pre>');
    
    // Inline Code
    html = html.replace(/`([^`]+)`/g, '<code class="bg-zinc-100 text-red-600 px-1.5 py-0.5 rounded font-mono text-xs">$1</code>');

    // Bold text
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // Bullet Lists
    html = html.replace(/^\s*-\s+(.*$)/gim, '<li class="list-disc ml-5 text-zinc-700 leading-relaxed">$1</li>');

    // Paragraphs (split by double lines)
    const blocks = html.split(/\n\r?\n/);
    const compiled = blocks
      .map((block) => {
        if (block.startsWith('<li') || block.startsWith('<h') || block.startsWith('<pre')) {
          return block;
        }
        return `<p class="text-xs text-zinc-700 leading-relaxed my-2">${block.replace(/\n/g, '<br/>')}</p>`;
      })
      .join('\n');

    return compiled;
  };

  return (
    <div className="flex flex-col border border-zinc-200 rounded-lg bg-white overflow-hidden shadow-sm h-full min-h-[300px]">
      {/* Editor toolbar */}
      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-4 py-2 select-none">
        <div className="flex items-center gap-1.5">
          {/* Tabs */}
          <button
            onClick={() => setActiveTab('write')}
            className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'write'
                ? 'bg-white shadow-sm border border-zinc-200 text-zinc-800'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Edit2 className="w-3 h-3" /> Edit
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'preview'
                ? 'bg-white shadow-sm border border-zinc-200 text-zinc-800'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Eye className="w-3 h-3" /> Preview
          </button>
        </div>

        {/* Formatting actions */}
        {activeTab === 'write' && (
          <div className="flex items-center gap-1 border-l border-zinc-200 pl-3">
            <button
              onClick={() => insertFormatting('**', '**')}
              className="p-1.5 hover:bg-zinc-200 text-zinc-500 hover:text-zinc-800 rounded transition-colors"
              title="Bold (**text**)"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => insertFormatting('- ')}
              className="p-1.5 hover:bg-zinc-200 text-zinc-500 hover:text-zinc-800 rounded transition-colors"
              title="List item (- )"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => insertFormatting('```\\n', '\\n```')}
              className="p-1.5 hover:bg-zinc-200 text-zinc-500 hover:text-zinc-800 rounded transition-colors"
              title="Code block (```code```)"
            >
              <Code className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Save Status Indicators */}
        <div className="text-[10px] font-semibold text-zinc-400 flex items-center gap-1.5">
          <Save className="w-3 h-3" />
          {saveStatus === 'saved' && (
            <span>
              Saved {lastSaved ? `at ${lastSaved.toLocaleTimeString()}` : ''}
            </span>
          )}
          {saveStatus === 'saving' && <span className="text-zinc-500 animate-pulse">Saving...</span>}
          {saveStatus === 'dirty' && <span className="text-amber-500">Unsaved changes</span>}
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex-1 min-h-[220px]">
        {activeTab === 'write' ? (
          <textarea
            ref={textareaRef}
            value={notes}
            onChange={handleNotesChange}
            placeholder="Write notes here... (Supports Markdown)"
            className="w-full h-full p-4 text-xs font-medium focus:outline-none resize-none font-mono text-zinc-800 placeholder-zinc-300 leading-relaxed"
          />
        ) : (
          <div
            className="p-4 overflow-y-auto max-h-[350px]"
            dangerouslySetInnerHTML={{ __html: renderMarkdownHtml(notes) }}
          />
        )}
      </div>
    </div>
  );
};
