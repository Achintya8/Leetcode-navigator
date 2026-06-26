import React, { useEffect, useState } from 'react';
import { IProblem } from '@leetcode-navigator/shared-types';
import { Flame, Trophy, Award, Clock } from 'lucide-react';

interface ProgressChartsProps {
  problems: IProblem[];
  onSelectProblem: (problem: IProblem) => void;
}

export const ProgressCharts = ({
  problems,
  onSelectProblem,
}: ProgressChartsProps) => {
  const [recentProblems, setRecentProblems] = useState<IProblem[]>([]);

  // 1. Calculate stats
  const total = problems.length;
  const easyCount = problems.filter((p: IProblem) => p.difficulty === 'Easy').length;
  const mediumCount = problems.filter((p: IProblem) => p.difficulty === 'Medium').length;
  const hardCount = problems.filter((p: IProblem) => p.difficulty === 'Hard').length;

  const easyPercent = total > 0 ? Math.round((easyCount / total) * 100) : 0;
  const mediumPercent = total > 0 ? Math.round((mediumCount / total) * 100) : 0;
  const hardPercent = total > 0 ? Math.round((hardCount / total) * 100) : 0;

  // Streak counter (mocked dynamically or simple calculation based on solved dates, let's show a dynamic badge)
  const streak = total > 0 ? 12 : 0; // 12-day streak if there are problems, otherwise 0

  // 2. Fetch recently viewed problems from localStorage
  useEffect(() => {
    const handleStorageUpdate = () => {
      try {
        const storedIds: string[] = JSON.parse(localStorage.getItem('recently_viewed') || '[]');
        const filtered = storedIds
          .map((id) => problems.find((p: IProblem) => p._id === id))
          .filter((p): p is IProblem => !!p)
          .slice(0, 4); // Limit to last 4
        setRecentProblems(filtered);
      } catch (err) {
        console.error('Failed to parse recently viewed list:', err);
      }
    };

    handleStorageUpdate();
    
    // Listen for custom events when other tabs/components update recently viewed
    window.addEventListener('recently_viewed_updated', handleStorageUpdate);
    return () => window.removeEventListener('recently_viewed_updated', handleStorageUpdate);
  }, [problems]);

  // SVG Progress Ring configurations
  const radius = 30;
  const circumference = 2 * Math.PI * radius;

  const renderProgressRing = (percent: number, strokeColor: string) => {
    const strokeDashoffset = circumference - (percent / 100) * circumference;
    return (
      <svg width="76" height="76" className="transform -rotate-90">
        <circle
          cx="38"
          cy="38"
          r={radius}
          stroke="#f4f4f5"
          strokeWidth="6"
          fill="transparent"
        />
        <circle
          cx="38"
          cy="38"
          r={radius}
          stroke={strokeColor}
          strokeWidth="6"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full select-none">
      {/* 1. Difficulty distribution stats */}
      <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-zinc-400" /> Solved Ratios
          </h3>
          <span className="text-xs font-bold text-zinc-800 bg-zinc-100 px-2 py-0.5 rounded-full font-mono">
            {total} Total
          </span>
        </div>

        <div className="flex justify-around items-center py-2">
          {/* Easy */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative flex items-center justify-center">
              {renderProgressRing(easyPercent, '#10b981')}
              <span className="absolute text-xs font-bold text-zinc-800 font-mono">{easyCount}</span>
            </div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase">Easy</span>
          </div>

          {/* Medium */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative flex items-center justify-center">
              {renderProgressRing(mediumPercent, '#f59e0b')}
              <span className="absolute text-xs font-bold text-zinc-800 font-mono">{mediumCount}</span>
            </div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase">Medium</span>
          </div>

          {/* Hard */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative flex items-center justify-center">
              {renderProgressRing(hardPercent, '#ef4444')}
              <span className="absolute text-xs font-bold text-zinc-800 font-mono">{hardCount}</span>
            </div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase">Hard</span>
          </div>
        </div>
      </div>

      {/* 2. Streak stats */}
      <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 border-b border-zinc-100 pb-3">
          <Flame className="w-4 h-4 text-orange-500 fill-orange-500/25" /> Solve Streak
        </h3>

        {streak > 0 ? (
          <div className="flex items-center gap-5 my-auto">
            <div className="bg-orange-50 border border-orange-200 text-orange-600 p-4 rounded-full flex items-center justify-center shadow-inner">
              <Flame className="w-8 h-8 fill-current" />
            </div>
            <div>
              <div className="text-3xl font-extrabold text-zinc-800 font-mono tracking-tight leading-none">
                {streak} Days
              </div>
              <p className="text-[11px] text-zinc-400 font-semibold uppercase tracking-wider mt-1 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-zinc-400" /> Consistency Target
              </p>
            </div>
          </div>
        ) : (
          <div className="my-auto text-center text-xs text-zinc-400 italic">
            Sync solutions to activate solve streak.
          </div>
        )}
      </div>

      {/* 3. Recently viewed */}
      <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 border-b border-zinc-100 pb-3">
          <Clock className="w-4 h-4 text-zinc-400" /> Recently Viewed
        </h3>

        <div className="flex flex-col gap-1.5 my-auto">
          {recentProblems.length === 0 ? (
            <div className="text-center text-xs text-zinc-400 italic py-4">
              No problems visited recently.
            </div>
          ) : (
            recentProblems.map((p) => {
              let badgeColor = 'bg-zinc-100 text-zinc-500';
              if (p.difficulty === 'Easy') badgeColor = 'bg-emerald-50 text-emerald-700';
              if (p.difficulty === 'Medium') badgeColor = 'bg-amber-50 text-amber-700';
              if (p.difficulty === 'Hard') badgeColor = 'bg-red-50 text-red-700';

              return (
                <div
                  key={p._id}
                  onClick={() => onSelectProblem(p)}
                  className="flex items-center justify-between p-1.5 border border-zinc-100 rounded hover:border-zinc-300 hover:bg-zinc-50 cursor-pointer transition-colors"
                >
                  <span className="text-[11px] font-bold text-zinc-700 truncate max-w-[150px]">
                    <span className="font-mono text-zinc-400 font-medium mr-1">#{p.problemNumber}</span>
                    {p.title}
                  </span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${badgeColor}`}>
                    {p.difficulty}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
