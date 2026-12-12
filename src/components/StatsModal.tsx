import React, { useState } from 'react';
import type { UserStats, ThemeMode, UserProfile } from '../types';
import { Flame, Clock, CheckCircle, Award, X, History, Pencil, Check } from 'lucide-react';
import { CarrotContributionGraph } from './CarrotContributionGraph';
import { useModalAccessibility } from '../hooks/useModalAccessibility';

interface StatsModalProps {
  isOpen: boolean;
  stats: UserStats;
  currentUser: UserProfile | null;
  theme: ThemeMode;
  todayKey?: string;
  onClose: () => void;
  onOpenAuth: () => void;
  onUpdateStreak?: (newStreak: number) => void;
}

export const StatsModal: React.FC<StatsModalProps> = React.memo(({
  isOpen,
  stats,
  currentUser,
  theme,
  todayKey,
  onClose,
  onOpenAuth,
  onUpdateStreak,
}) => {
  const isMatteBlack = theme === 'matte-black';
  const isCleanGreen = theme === 'clean-green';
  const isDark = theme === 'dark-mesh' || isMatteBlack;
  const [isEditingStreak, setIsEditingStreak] = useState(false);
  const [streakInput, setStreakInput] = useState('');
  const dialogRef = useModalAccessibility(isOpen, onClose);

  if (!isOpen) return null;

  const handleSaveStreak = () => {
    const val = parseInt(streakInput.trim(), 10);
    if (!isNaN(val) && val >= 0) {
      onUpdateStreak?.(val);
    }
    setIsEditingStreak(false);
  };

  // Format total focus time in hours (with 1 decimal place)
  const totalHours = (stats.totalFocusMinutes / 60).toFixed(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="absolute inset-0" onClick={onClose} />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="stats-modal-title"
        tabIndex={-1}
        className={`relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl p-4 sm:p-6 shadow-2xl transition-all duration-300 select-none outline-none ${isMatteBlack
            ? 'bg-[#0f0f12] border border-neutral-700/80 text-white shadow-2xl shadow-black/95'
            : isDark
              ? 'bg-[#140a12]/95 border border-pink-500/25 text-white shadow-2xl shadow-pink-950/60'
              : isCleanGreen
                ? 'bg-[#f5f8f2]/95 border border-emerald-300/80 text-emerald-950 shadow-2xl shadow-emerald-950/20'
                : 'bg-white/95 border border-pink-200 text-pink-950 shadow-pink-200/50'
          }`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between pb-3 border-b ${isCleanGreen ? 'border-emerald-500/20' : 'border-pink-500/20'} mb-4`}>
          <div className="flex items-center space-x-2.5">
            <div
              className={`p-2 rounded-xl ${isDark ? 'bg-orange-500/20 text-orange-400' : isCleanGreen ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-600'
                }`}
            >
              <Flame size={20} aria-hidden="true" className="stroke-[2.5]" />
            </div>
            <div>
              <h3 id="stats-modal-title" className="text-lg font-bold">Focus Statistics</h3>
              <p className={`text-xs ${isDark ? 'text-pink-300/70' : isCleanGreen ? 'text-emerald-900/70' : 'text-pink-900/70'}`}>
                {currentUser ? `Account: ${currentUser.name}` : 'Local Guest Session'}
              </p>
            </div>
          </div >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close statistics modal"
            className={`p-1.5 rounded-lg transition-colors ${isDark ? 'hover:bg-white/10 text-pink-200/70 hover:text-pink-100' : isCleanGreen ? 'hover:bg-emerald-100 text-emerald-800' : 'hover:bg-pink-100 text-pink-800'
              }`}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div >

        {/* Content body */}
        < div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin" >
          {/* Sign in reminder banner if not signed in */}
          {
            !currentUser && (
              <div className={`p-3.5 rounded-2xl flex items-center justify-between text-xs ${isDark ? 'bg-pink-950/40 border border-pink-500/30 text-pink-200' : isCleanGreen ? 'bg-emerald-100/70 border border-emerald-200 text-emerald-900' : 'bg-pink-100/70 border border-pink-200 text-pink-900'
                }`}>
                <span>Sign in to keep your stats saved permanently!</span>
                <button
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-colors text-white ${isCleanGreen ? 'bg-emerald-700 hover:bg-emerald-600 shadow-[0_0_10px_rgba(45,90,39,0.3)]' : 'bg-pink-600 hover:bg-pink-500 shadow-[0_0_10px_rgba(244,63,94,0.3)]'}`}
                >
                  Sign In
                </button>
              </div>
            )
          }

          {/* Quick Stats Grid (Hours Focused) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* Streak */}
              < div className={`p-3.5 rounded-2xl flex flex-col items-center justify-center text-center relative group ${isDark ? 'bg-white/[0.04] border border-pink-500/15' : isCleanGreen ? 'bg-emerald-50/80 border border-emerald-200/80' : 'bg-pink-50 border border-pink-100'
                }`}>
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Flame size={20} className={isCleanGreen ? 'text-amber-500' : 'text-orange-400'} />
                {onUpdateStreak && !isEditingStreak && (
                  <button
                    onClick={() => {
                      setStreakInput(String(stats.streakDays));
                      setIsEditingStreak(true);
                    }}
                    title="Adjust actual streak"
                    className="opacity-0 group-hover:opacity-75 hover:!opacity-100 p-0.5 rounded transition-opacity"
                  >
                    <Pencil size={11} className={isDark ? 'text-pink-300' : isCleanGreen ? 'text-emerald-700' : 'text-pink-700'} />
                  </button>
                )}
              </div>

              {isEditingStreak ? (
                <div className="flex items-center space-x-1 my-0.5">
                  <input
                    type="number"
                    min="0"
                    max="999"
                    value={streakInput}
                    onChange={(e) => setStreakInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveStreak();
                      if (e.key === 'Escape') setIsEditingStreak(false);
                    }}
                    className={`w-14 text-center font-bold text-lg rounded-lg border px-1 py-0.5 outline-none ${isMatteBlack
                        ? 'bg-neutral-800 border-neutral-700 text-white'
                        : isDark
                          ? 'bg-pink-950/80 border-pink-500/40 text-pink-100'
                          : isCleanGreen
                            ? 'bg-white border-emerald-300 text-emerald-950'
                            : 'bg-white border-pink-300 text-pink-950'
                      }`}
                    autoFocus
                  />
                  <button
                    onClick={handleSaveStreak}
                    title="Save streak"
                    className={`p-1 rounded-lg text-white transition-colors ${isCleanGreen ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-pink-500 hover:bg-pink-600'}`}
                  >
                    <Check size={12} />
                  </button>
                </div>
              ) : (
                <span className="text-xl font-bold">{stats.streakDays}</span>
              )}

              <span className={`text-[11px] font-medium ${isDark ? 'text-pink-300/50' : isCleanGreen ? 'text-emerald-900/60' : 'text-pink-900/50'}`}>Day Streak</span>
            </div>

            {/* Total Focus Time (in Hours) */}
            <div className={`p-3.5 rounded-2xl flex flex-col items-center justify-center text-center ${isDark ? 'bg-white/[0.04] border border-pink-500/15' : isCleanGreen ? 'bg-emerald-50/80 border border-emerald-200/80' : 'bg-pink-50 border border-pink-100'
              }`}>
              <Clock size={20} className={`${isCleanGreen ? 'text-emerald-700' : 'text-pink-400'} mb-1`} />
              <span className="text-xl font-bold">
                {totalHours} <span className="text-xs font-semibold opacity-75">hrs</span>
              </span>
              <span className={`text-[11px] font-medium ${isDark ? 'text-pink-300/50' : isCleanGreen ? 'text-emerald-900/60' : 'text-pink-900/50'}`}>Total Time</span>
            </div>

            {/* Completed Sessions */}
            <div className={`p-3.5 rounded-2xl flex flex-col items-center justify-center text-center ${isDark ? 'bg-white/[0.04] border border-pink-500/15' : isCleanGreen ? 'bg-emerald-50/80 border border-emerald-200/80' : 'bg-pink-50 border border-pink-100'
              }`}>
              <Award size={20} className={`${isCleanGreen ? 'text-emerald-700' : 'text-pink-400'} mb-1`} />
              <span className="text-xl font-bold">{stats.completedFocusSessions}</span>
              <span className={`text-[11px] font-medium ${isDark ? 'text-pink-300/50' : isCleanGreen ? 'text-emerald-900/60' : 'text-pink-900/50'}`}>Sessions</span>
            </div>

            {/* Completed Tasks */}
            <div className={`p-3.5 rounded-2xl flex flex-col items-center justify-center text-center ${isDark ? 'bg-white/[0.04] border border-pink-500/15' : isCleanGreen ? 'bg-emerald-50/80 border border-emerald-200/80' : 'bg-pink-50 border border-pink-100'
              }`}>
              <CheckCircle size={20} className="text-emerald-500 mb-1" />
              <span className="text-xl font-bold">{stats.completedTasksCount}</span>
              <span className={`text-[11px] font-medium ${isDark ? 'text-pink-300/50' : isCleanGreen ? 'text-emerald-900/60' : 'text-pink-900/50'}`}>Tasks Done</span>
            </div>
          </div>

          {/* GitHub Style Contribution Graph with Carrots */}
          <CarrotContributionGraph
            dailyActivity={stats.dailyActivity}
            theme={theme}
            todayKey={todayKey}
          />

          {/* Session History Log (Durations in Hours) */}
          <div className={`p-4 rounded-2xl ${isDark ? 'bg-white/[0.04] border border-pink-500/15' : isCleanGreen ? 'bg-emerald-50/70 border border-emerald-200/70' : 'bg-pink-50/70 border border-pink-100'}`}>
            <div className="flex items-center space-x-2 mb-3">
              <History size={15} className={isDark ? 'text-pink-400' : isCleanGreen ? 'text-emerald-700' : 'text-pink-600'} />
              <h4 className="text-xs font-bold uppercase tracking-wider">Recent Activity</h4>
            </div>

            {stats.history.length === 0 ? (
              <p className={`text-xs text-center py-4 ${isDark ? 'text-pink-300/40' : isCleanGreen ? 'text-emerald-900/50' : 'text-pink-900/50'}`}>
                Complete your first focus session to log history here!
              </p>
            ) : (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {stats.history.slice(0, 8).map((item) => {
                  const date = new Date(item.date);
                  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  const itemHours = (item.durationMinutes / 60).toFixed(1);

                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between p-2 rounded-xl text-xs ${isDark ? 'bg-white/[0.04] border border-pink-500/10' : isCleanGreen ? 'bg-white/90 border border-emerald-200/70 text-emerald-950' : 'bg-white border border-pink-100'
                        }`}
                    >
                      <div className="flex items-center space-x-2 truncate">
                        <span className={`w-2 h-2 rounded-full ${item.mode === 'focus' ? (isCleanGreen ? 'bg-emerald-600' : 'bg-pink-500') : (isCleanGreen ? 'bg-pink-400' : 'bg-rose-400')}`} />
                        <span className={`font-semibold capitalize ${isDark ? 'text-pink-100' : isCleanGreen ? 'text-emerald-950' : 'text-pink-950'}`}>
                          {item.mode === 'shortBreak' ? 'Short Break' : item.mode === 'longBreak' ? 'Long Break' : 'Focus'}
                        </span>
                        {item.taskTitle && (
                          <span className={`truncate ${isDark ? 'text-pink-200/50' : isCleanGreen ? 'text-emerald-900/60' : 'text-pink-900/60'}`}>
                            — {item.taskTitle}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-3 shrink-0 ml-2 font-mono">
                        <span className={`font-bold ${isCleanGreen ? 'text-emerald-800' : 'text-pink-300'}`}>{itemHours} hrs</span>
                        <span className={isDark ? 'text-pink-300/40' : isCleanGreen ? 'text-emerald-900/40' : 'text-pink-900/40'}>{timeStr}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div >
      </div >
    </div >
  );
});
