import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toggleStarProblem } from '../lib/api';
import { Star, MessageSquareCode, Eye, Play } from 'lucide-react';
import { IProblem } from '@leetcode-navigator/shared-types';

interface ProblemCardProps {
  problem: IProblem;
  onSelect: (problem: IProblem) => void;
}

export const ProblemCard = ({ problem, onSelect }: ProblemCardProps) => {
  const queryClient = useQueryClient();

  const starMutation = useMutation({
    mutationFn: () => toggleStarProblem(problem._id),
    onMutate: async () => {
      // Cancel queries
      await queryClient.cancelQueries({ queryKey: ['problems'] });

      // Snapshot previous state
      const previousProblems = queryClient.getQueryData(['problems']);

      // Optimistically update
      queryClient.setQueryData(['problems'], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          problems: old.problems.map((p: any) =>
            p._id === problem._id ? { ...p, starred: !p.starred } : p
          ),
        };
      });

      return { previousProblems };
    },
    onError: (err, newTodo, context) => {
      if (context?.previousProblems) {
        queryClient.setQueryData(['problems'], context.previousProblems);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['problems'] });
    },
  });

  const handleStarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    starMutation.mutate();
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'bg-emerald-50 text-emerald-700 border-emerald-250';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-250';
      case 'Hard':
        return 'bg-red-50 text-red-700 border-red-250';
      default:
        return 'bg-zinc-50 text-zinc-600 border-zinc-200';
    }
  };

  return (
    <div
      onClick={() => onSelect(problem)}
      className="bg-white border border-zinc-200 rounded-xl p-5 hover:border-zinc-400 hover:shadow-md cursor-pointer transition-all duration-300 flex flex-col justify-between gap-4 select-none relative group"
    >
      {/* Top Section */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <span className={`self-start px-2 py-0.5 border rounded-full text-[10px] font-bold ${getDifficultyColor(problem.difficulty)}`}>
            {problem.difficulty}
          </span>
          <h3 className="text-sm font-bold text-zinc-800 line-clamp-1 group-hover:text-zinc-950 transition-colors">
            <span className="text-zinc-400 mr-1.5 font-mono">#{problem.problemNumber}</span>
            {problem.title}
          </h3>
        </div>

        <button
          onClick={handleStarClick}
          className="p-1.5 text-zinc-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-all shrink-0"
          title={problem.starred ? 'Unstar solution' : 'Star solution'}
        >
          <Star
            className={`w-4 h-4 transition-all ${
              problem.starred
                ? 'fill-amber-500 stroke-amber-500 scale-110'
                : 'stroke-current'
            }`}
          />
        </button>
      </div>

      {/* Topics Tags Chips */}
      <div className="flex flex-wrap gap-1.5">
        {problem.topics.slice(0, 3).map((topic: string) => (
          <span
            key={topic}
            className="px-2 py-0.5 bg-zinc-50 text-zinc-500 border border-zinc-150 rounded text-[9px] font-semibold"
          >
            {topic}
          </span>
        ))}
        {problem.topics.length > 3 && (
          <span className="px-2 py-0.5 bg-zinc-50 text-zinc-400 rounded text-[9px] font-semibold">
            +{problem.topics.length - 3} more
          </span>
        )}
      </div>

      {/* Bottom info panel (synced & indicators) */}
      <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-[10px] text-zinc-400 font-semibold mt-1">
        <span className="font-mono text-zinc-400/80">
          sha: {problem.githubSha.substring(0, 7)}
        </span>

        <div className="flex items-center gap-2">
          {problem.notes && (
            <span title="Has notes">
              <MessageSquareCode className="w-3.5 h-3.5 text-zinc-500" />
            </span>
          )}
          {problem.visualizationConfig && (
            <span title="Has visualization">
              <Play className="w-3.5 h-3.5 text-blue-600 fill-blue-50/20" />
            </span>
          )}
          <Eye className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-500 transition-colors" />
        </div>
      </div>
    </div>
  );
};
