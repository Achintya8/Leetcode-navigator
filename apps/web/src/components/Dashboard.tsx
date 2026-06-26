import React, { useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useStore } from '../stores/useStore';
import { fetchProblems, fetchCustomLists } from '../lib/api';
import { Sidebar } from './Sidebar';
import { ProblemCard } from './ProblemCard';
import { ProblemDetail } from './ProblemDetail';
import { ProgressCharts } from './ProgressCharts';
import { BookOpen, AlertCircle, HelpCircle, Loader2 } from 'lucide-react';
import { IProblem } from '@leetcode-navigator/shared-types';

export const Dashboard: React.FC = () => {
  const [selectedProblem, setSelectedProblem] = useState<IProblem | null>(null);

  // Store filter values
  const {
    search,
    selectedDifficulty,
    selectedTopics,
    starredOnly,
    sortBy,
    selectedListId,
    resetFilters,
  } = useStore();

  // Queries Custom Lists (to fetch active name for heading)
  const { data: customLists = [] } = useQuery({
    queryKey: ['customLists'],
    queryFn: fetchCustomLists,
  });

  // Query Problems in Infinite Scrolling mode (Cursor based)
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isLoading,
    isError,
    refetch,
  } = useInfiniteQuery({
    queryKey: [
      'problems',
      search,
      selectedDifficulty,
      selectedTopics,
      starredOnly,
      sortBy,
      selectedListId,
    ],
    queryFn: ({ pageParam = null }) =>
      fetchProblems({
        search,
        difficulty: selectedDifficulty,
        topics: selectedTopics,
        starred: starredOnly,
        sortBy,
        cursor: pageParam as number | null,
      }),
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.nextCursor : undefined),
    initialPageParam: null,
  });

  // Flat map all page query listings
  const problemsList: IProblem[] = data ? data.pages.flatMap((page) => page.problems) : [];

  // Determine header title
  let headerTitle = 'All Submissions';
  let headerDesc = 'Explore your synced LeetCode solutions and algorithm visualizations.';

  if (starredOnly) {
    headerTitle = 'Starred Solutions';
    headerDesc = 'Review and refine your starred LeetCode submissions.';
  } else if (selectedListId) {
    const activeList = customLists.find((l: any) => l._id === selectedListId);
    headerTitle = activeList ? `${activeList.name}` : 'Custom List';
    headerDesc = activeList?.description || 'Custom collection of problem revisions.';
  }

  // Skeleton card builder
  const renderSkeletons = () => {
    return Array.from({ length: 6 }).map((_, idx) => (
      <div
        key={`skel-${idx}`}
        className="bg-white border border-zinc-200 rounded-xl p-5 h-44 animate-pulse flex flex-col justify-between"
      >
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-2 w-3/4">
            <div className="h-4 bg-zinc-200 rounded w-1/4"></div>
            <div className="h-5 bg-zinc-200 rounded w-full"></div>
          </div>
          <div className="w-6 h-6 bg-zinc-200 rounded"></div>
        </div>
        <div className="flex gap-1.5">
          <div className="h-4 bg-zinc-200 rounded w-16"></div>
          <div className="h-4 bg-zinc-200 rounded w-20"></div>
        </div>
        <div className="h-4 bg-zinc-200 rounded w-1/2 mt-2"></div>
      </div>
    ));
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 w-full overflow-hidden select-none">
      {/* 1. Sidebar Panel */}
      <Sidebar />

      {/* 2. Main Content Board */}
      <main className="flex-1 p-6 md:p-8 flex flex-col gap-8 overflow-y-auto max-h-screen">
        
        {/* Top Header stats */}
        <div className="flex flex-col gap-1 select-none">
          <h2 className="text-2xl font-extrabold text-zinc-900 tracking-tight">{headerTitle}</h2>
          <p className="text-xs font-medium text-zinc-400">{headerDesc}</p>
        </div>

        {/* Aggregate Stats Dashboard */}
        <ProgressCharts
          problems={problemsList}
          onSelectProblem={(p: IProblem) => setSelectedProblem(p)}
        />

        {/* Grid Title / Count details */}
        <div className="flex justify-between items-center select-none border-b border-zinc-200 pb-3">
          <h3 className="text-sm font-bold text-zinc-800 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-zinc-500" />
            Matching Submissions
          </h3>
          <span className="text-xs font-semibold text-zinc-400">
            {problemsList.length} items loaded
          </span>
        </div>

        {/* Loading Spinner / Skeletons */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {renderSkeletons()}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-zinc-200 rounded-xl p-8 gap-3 text-center">
            <AlertCircle className="w-10 h-10 text-red-500" />
            <h3 className="text-sm font-bold text-zinc-700">Failed to connect to API</h3>
            <p className="text-xs text-zinc-400">Please make sure the Express backend server is running.</p>
            <button
              onClick={() => refetch()}
              className="px-4 py-2 bg-zinc-900 text-white rounded text-xs font-semibold hover:bg-zinc-800 transition-colors"
            >
              Retry Connection
            </button>
          </div>
        ) : problemsList.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-zinc-200 rounded-xl p-8 gap-4 text-center">
            <HelpCircle className="w-12 h-12 text-zinc-300" />
            <div>
              <h3 className="text-sm font-bold text-zinc-700">No submissions found</h3>
              <p className="text-xs text-zinc-400 max-w-sm mt-1 leading-relaxed">
                We couldn't find any Java solutions in your repository matching current filters. Clean filters or trigger sync.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={resetFilters}
                className="px-3.5 py-2 border border-zinc-200 hover:border-zinc-300 rounded text-xs font-semibold hover:bg-zinc-50 transition-colors"
              >
                Clear Active Filters
              </button>
            </div>
          </div>
        ) : (
          /* Main Problem Cards Grid */
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {problemsList.map((problem) => (
                <ProblemCard
                  key={problem._id}
                  problem={problem}
                  onSelect={(p: IProblem) => setSelectedProblem(p)}
                />
              ))}
            </div>

            {/* Pagination Action Trigger */}
            {hasNextPage && (
              <div className="flex justify-center mt-2">
                <button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="py-2 px-6 border border-zinc-200 hover:border-zinc-400 text-zinc-800 bg-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  {isFetchingNextPage && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isFetchingNextPage ? 'Loading more...' : 'Load More Solutions'}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* 3. Problem Detail Drawer Overlay */}
      {selectedProblem && (
        <ProblemDetail
          problem={selectedProblem}
          onClose={() => {
            setSelectedProblem(null);
            // Refresh stats list after close in case star/notes status modified
            refetch();
          }}
        />
      )}
    </div>
  );
};
