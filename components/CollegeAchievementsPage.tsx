import React, { useState } from 'react';
import { COLLEGE_ACHIEVEMENTS } from '../constants';
import { CollegeAchievement } from '../types';
import { TrophyIcon, AcademicCapIcon, MicrophoneIcon, DocumentTextIcon, HeartIcon } from './IconComponents';

const CollegeAchievementsPage: React.FC = () => {
  const [selectedLevel, setSelectedLevel] = useState<'All' | 'International' | 'National' | 'University' | 'College'>('All');

  const categoryIcons: Record<CollegeAchievement['category'], React.ReactNode> = {
    Sports: <TrophyIcon className="w-8 h-8 text-yellow-400" />,
    Academics: <AcademicCapIcon className="w-8 h-8 text-cyan-400" />,
    Cultural: <MicrophoneIcon className="w-8 h-8 text-pink-400" />,
    Research: <DocumentTextIcon className="w-8 h-8 text-purple-400" />,
    Social: <HeartIcon className="w-8 h-8 text-red-400" />,
  };

  const levelColors: Record<CollegeAchievement['level'], string> = {
    International: 'bg-gradient-to-r from-purple-600 to-indigo-600',
    National: 'bg-gradient-to-r from-blue-600 to-cyan-600',
    University: 'bg-gradient-to-r from-green-600 to-emerald-600',
    College: 'bg-gradient-to-r from-yellow-600 to-amber-600',
  };

  const filteredAchievements = selectedLevel === 'All' 
    ? COLLEGE_ACHIEVEMENTS 
    : COLLEGE_ACHIEVEMENTS.filter(achievement => achievement.level === selectedLevel);

  const levelOptions = ['All', 'International', 'National', 'University', 'College'];

  return (
    <div className="animate-fade-in-scale max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
          AIMS INSTITUTES Achievements
        </h1>
        <p className="text-lg text-blue-300 mt-2">A Legacy of Excellence and Pride</p>
      </div>

      {/* Filtering Menu */}
      <div className="mb-12 bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10">
        <h2 className="text-2xl font-bold text-white mb-4 text-center">Filter by Level</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {levelOptions.map((level) => (
            <button
              key={level}
              onClick={() => setSelectedLevel(level as any)}
              className={`px-5 py-2 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 ${
                selectedLevel === level
                  ? level === 'All' 
                    ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/30' 
                    : level === 'International' 
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                      : level === 'National' 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                        : level === 'University' 
                          ? 'bg-green-600 text-white shadow-lg shadow-green-500/30'
                          : 'bg-yellow-600 text-white shadow-lg shadow-yellow-500/30'
                  : 'bg-slate-800 text-blue-200 hover:bg-slate-700'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute top-0 left-6 md:left-1/2 -translate-x-1/2 h-full w-1 bg-blue-800/50 rounded-full"></div>

        {filteredAchievements.map((achievement, index) => (
          <div key={achievement.id} className="timeline-item relative pl-20 md:pl-0 mb-12">
            <div className={`flex items-center w-full ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
              {/* Card */}
              <div className="w-full md:w-1/2">
                <div className={`md:pr-8 ${index % 2 === 0 ? 'md:pr-0 md:pl-8' : ''}`}>
                   <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10 transform transition-transform hover:scale-105 hover:shadow-cyan-500/20">
                     <div className="flex justify-between items-start">
                       <p className={`font-bold text-2xl mb-1 ${
                         {
                           Sports: 'text-yellow-400',
                           Academics: 'text-cyan-400',
                           Cultural: 'text-pink-400',
                           Research: 'text-purple-400',
                           Social: 'text-red-400',
                         }[achievement.category]
                       }`}>{achievement.title}</p>
                       <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${levelColors[achievement.level]}`}>
                         {achievement.level}
                       </span>
                     </div>
                     <p className="text-sm text-blue-200">{achievement.description}</p>
                   </div>
                </div>
              </div>
              
              {/* Spacer for desktop */}
              <div className="hidden md:block w-1/2"></div>
            </div>

            {/* Dot and Icon - absolute position to sit on the line */}
            <div className="absolute top-1/2 -translate-y-1/2 left-6 md:left-1/2 -translate-x-1/2 z-10 flex items-center justify-center flex-col bg-blue-900 shadow-xl w-24 h-24 rounded-full border-4 border-blue-700">
                {categoryIcons[achievement.category]}
                <span className="font-bold text-lg mt-1 text-white">{achievement.year}</span>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes fade-in-scale {
            from { opacity: 0; transform: scale(0.98); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale {
            animation: fade-in-scale 0.5s ease-out forwards;
        }
        .timeline-item {
          opacity: 0;
          transform: translateY(20px);
          animation: slide-up-fade-in 0.6s ease-out forwards;
        }
        ${filteredAchievements.map((_, index) => `
          .timeline-item:nth-child(${index + 1}) {
            animation-delay: ${index * 0.15}s;
          }
        `).join('')}
        @keyframes slide-up-fade-in {
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
      `}</style>
    </div>
  );
};

export default CollegeAchievementsPage;