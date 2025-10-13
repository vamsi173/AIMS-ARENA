
import React, { useState, useEffect } from 'react';
import { Feedback, User, NotificationType, ReactionType } from '../types';
import * as db from '../services/dbService';
import { LoadingSpinnerIcon, StarIcon, HeartIcon, ThumbsUpIcon, FireIcon, LightBulbIcon, FaceSmileBeamIcon } from './IconComponents';

interface FeedbackPageProps {
  user: User;
  showNotification: (message: string, type: NotificationType) => void;
}

const reactionIcons: { [key in ReactionType]: React.ReactNode } = {
    '❤️': <HeartIcon className="w-5 h-5" />,
    '👍': <ThumbsUpIcon className="w-5 h-5" />,
    '🔥': <FireIcon className="w-5 h-5" />,
    '💡': <LightBulbIcon className="w-5 h-5" />,
    '🤩': <FaceSmileBeamIcon className="w-5 h-5" />,
};
const reactionColors: { [key in ReactionType]: string } = {
    '❤️': 'text-red-400',
    '👍': 'text-cyan-400',
    '🔥': 'text-orange-400',
    '💡': 'text-yellow-400',
    '🤩': 'text-pink-400',
};


const FeedbackPage: React.FC<FeedbackPageProps> = ({ user, showNotification }) => {
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newFeedbackText, setNewFeedbackText] = useState('');
  const [newFeedbackRating, setNewFeedbackRating] = useState(0);
  const [showName, setShowName] = useState(true);

  // Add state for users to get profile pictures
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const loadData = async () => {
        setIsLoading(true);
        try {
            const [feedbackData, usersData] = await Promise.all([
                db.getFeedback(),
                db.getAllUsers()
            ]);
            setFeedbackList(feedbackData);
            setUsers(usersData);
        } catch (err) {
            console.error("Failed to load feedback", err);
            showNotification("Could not load feedback. Please try again later.", "error");
        } finally {
            setIsLoading(false);
        }
    };
    loadData();
  }, [showNotification]);

  const handleRatingChange = (rating: number) => {
    if (rating === newFeedbackRating) {
      setNewFeedbackRating(0); // Allow deselecting
    } else {
      setNewFeedbackRating(rating);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newFeedbackText.trim().length < 10) {
      showNotification('Feedback must be at least 10 characters long.', 'error');
      return;
    }
    if (newFeedbackRating === 0) {
      showNotification('Please select a star rating.', 'error');
      return;
    }
    setIsSubmitting(true);
    
    const feedbackData = {
        text: newFeedbackText,
        rating: newFeedbackRating,
        name: showName ? user.name : 'Anonymous',
        department: user.department,
    };

    try {
        const newFeedback = await db.addFeedback(feedbackData);
        setFeedbackList(prev => [newFeedback, ...prev]);
        setNewFeedbackText('');
        setNewFeedbackRating(0);
        showNotification('Thank you! Your feedback has been submitted.', 'success');
    } catch (err) {
        console.error("Failed to submit feedback", err);
        showNotification('There was an error submitting your feedback.', 'error');
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const handleReactionClick = async (feedbackId: string, reaction: ReactionType) => {
    const feedbackToUpdate = feedbackList.find(f => f.id === feedbackId);
    if (!feedbackToUpdate) return;
    
    const updatedReactions = { ...feedbackToUpdate.reactions };
    updatedReactions[reaction] = (updatedReactions[reaction] || 0) + 1;
    
    const updatedFeedback = { ...feedbackToUpdate, reactions: updatedReactions };

    // Update state immediately for snappy UI
    setFeedbackList(prevList => prevList.map(f => f.id === feedbackId ? updatedFeedback : f));
    
    // Persist change to DB
    await db.updateFeedback(updatedFeedback);
  };

  const StarRatingInput: React.FC = () => {
    const [hoverRating, setHoverRating] = useState(0);
    return (
      <div className="flex justify-center space-x-2">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            onClick={() => handleRatingChange(star)}
            className="transform transition-transform hover:scale-110"
            aria-label={`Rate ${star} stars`}
          >
            <StarIcon className={`w-10 h-10 transition-colors duration-200 ${(hoverRating >= star || newFeedbackRating >= star) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}`} />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="animate-fade-in-scale max-w-4xl mx-auto text-white">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          💬 Share Your Thoughts — We’re Listening!
        </h1>
        <p className="text-lg text-indigo-200 mt-4 max-w-2xl mx-auto">
          We’re always improving, and your voice helps us grow. Drop your feedback, ideas, or even a quick “you’re doing great!” — and see what others are saying too 🌟
        </p>
      </div>
      
      {/* Submission Form */}
      <form onSubmit={handleSubmitFeedback} className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 sm:p-8 mb-12 shadow-2xl">
        <textarea
          value={newFeedbackText}
          onChange={(e) => setNewFeedbackText(e.target.value)}
          className="w-full bg-black/20 text-white rounded-lg p-4 h-32 resize-none placeholder-slate-400 focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition"
          placeholder="✍️ Tell us what you love, what could be better, or a feature you’d like to see..."
        />
        <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <StarRatingInput />
            <div className="flex items-center">
                 <input
                    type="checkbox"
                    id="showName"
                    checked={showName}
                    onChange={(e) => setShowName(e.target.checked)}
                    className="h-5 w-5 rounded border-gray-300 text-pink-500 focus:ring-pink-500"
                />
                <label htmlFor="showName" className="ml-2 block text-sm text-indigo-200">
                    Show my name ({user.name})
                </label>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full md:w-auto flex justify-center items-center bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold py-3 px-8 rounded-full hover:from-pink-600 hover:to-purple-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? <LoadingSpinnerIcon className="w-6 h-6" /> : '🚀 Send Feedback'}
            </button>
        </div>
      </form>
      
      {/* Feedback List */}
      <div>
        <h2 className="text-3xl font-bold text-center mb-8">🌍 What Our Community Is Saying</h2>
        {isLoading ? (
             <div className="space-y-4">
                <div className="h-40 bg-white/5 rounded-2xl animate-pulse"></div>
                <div className="h-40 bg-white/5 rounded-2xl animate-pulse" style={{ animationDelay: '0.1s' }}></div>
            </div>
        ) : (
          <div className="space-y-6">
            {feedbackList.map(feedback => (
              <div key={feedback.id} className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 shadow-lg">
                <div className="flex justify-between items-start">
                  <div className="flex items-center">
                    {/* Get user profile picture */}
                    {(() => {
                      const feedbackUser = users.find(u => u.name === feedback.name);
                      return feedbackUser?.profilePic ? (
                        <img 
                          src={feedbackUser.profilePic} 
                          alt={feedback.name || 'Anonymous'} 
                          className="w-10 h-10 rounded-full object-cover border-2 border-cyan-400 mr-3"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center mr-3">
                          <span className="text-cyan-400 font-bold">
                            {(feedback.name || 'A').charAt(0).toUpperCase()}
                          </span>
                        </div>
                      );
                    })()}
                    <div>
                      <p className="font-bold text-lg">{feedback.name || 'Anonymous'}</p>
                      <p className="text-xs text-indigo-300">{feedback.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className="text-yellow-400 font-bold mr-1">{feedback.rating}</span>
                    <StarIcon className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  </div>
                </div>
                <p className="my-4 text-indigo-100">{feedback.text}</p>
                <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                  {(Object.keys(reactionIcons) as ReactionType[]).map(reaction => (
                    <button
                      key={reaction}
                      onClick={() => handleReactionClick(feedback.id, reaction)}
                      className="bg-white/10 hover:bg-white/20 rounded-full px-3 py-1.5 text-xs flex items-center space-x-2 transition-colors"
                      aria-label={`React with ${reaction}`}
                    >
                      <span>{reactionIcons[reaction]}</span>
                      <span className={`font-semibold ${reactionColors[reaction]}`}>{feedback.reactions[reaction] || 0}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes fade-in-scale { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in-scale { animation: fade-in-scale 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default FeedbackPage;
