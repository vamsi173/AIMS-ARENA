import React, { useMemo, useRef } from 'react';
import { Booking, User, Sport } from '../types';
import { TIME_SLOTS } from '../constants';
import { StarIcon, TrophyIcon, SparklesIcon, ChevronLeftIcon, ChevronRightIcon, FireIcon, UserCircleIcon } from './IconComponents';

interface RecommendationCardProps {
  allBookings: Booking[];
  user: User;
  sports: Sport[];
  allUsers: User[]; // Add allUsers prop to get profile pictures
  onBook: (sport: Sport, date: Date) => void;
}

type Recommendation = {
  type: 'favorite' | 'popular' | 'discover' | 'filling_fast';
  title: string;
  sport: Sport;
  timeSlot: string;
  date: Date;
  dayLabel: 'Today' | 'Tomorrow';
};

// Helper to get current time in IST
const getISTNow = (): Date => new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));

// Helper to parse the start hour from a time slot string (e.g., "04:00 PM - 05:00 PM" -> 16)
const parseSlotStartHour = (slot: string): number => {
    const timePart = slot.split(' ')[0];
    const ampmPart = slot.split(' ')[1];
    let [hours] = timePart.split(':').map(Number);
    if (ampmPart.toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (ampmPart.toUpperCase() === 'AM' && hours === 12) hours = 0;
    return hours;
};

const Recommendations: React.FC<RecommendationCardProps> = ({ allBookings, user, sports, allUsers, onBook }) => {
  // Create a map of users for quick lookup
  const userMap = useMemo(() => {
    const map: Record<string, User> = {};
    allUsers.forEach(u => {
      map[u.name.toLowerCase()] = u;
    });
    return map;
  }, [allUsers]);

  const recommendations = useMemo(() => {
    const result: Recommendation[] = [];
    // Use a Set to track sport-day combinations to avoid duplicates
    const recommendedCombinations = new Set<string>();

    const istNow = getISTNow();
    const currentHour = istNow.getHours();
    
    const today = new Date();
    today.setHours(0,0,0,0);
    const todayStr = today.toLocaleDateString('en-CA');

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const tomorrowStr = tomorrow.toLocaleDateString('en-CA');
    
    const todaysBookings = allBookings.filter(b => b.date === todayStr && b.status === 'Confirmed');
    const tomorrowsBookings = allBookings.filter(b => b.date === tomorrowStr && b.status === 'Confirmed');
    
    // Helper to get available slots for a given sport and day
    const getAvailableSlots = (sportName: string, date: Date, dateStr: string, bookingsForDate: Booking[]): string[] => {
        const isToday = dateStr === todayStr;
        return TIME_SLOTS.filter(slot => {
            const slotStartHour = parseSlotStartHour(slot);
            // For debugging - let's log some information
            if (isToday && slotStartHour <= currentHour) {
                return false; // Slot is in the past for today
            }
            return !bookingsForDate.some(b => b.sport === sportName && b.timeSlot === slot);
        });
    };

    // For admin users, show more general recommendations
    if (user.role === 'admin') {
        // 1. "Most Popular Today" - Show the most booked sports for today
        const todaySportCounts = todaysBookings.reduce((acc, booking) => {
            acc[booking.sport] = (acc[booking.sport] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        
        const sortedTodaySports = Object.keys(todaySportCounts)
            .sort((a, b) => todaySportCounts[b] - todaySportCounts[a]);
        
        for (const sportName of sortedTodaySports) {
            if (result.length >= 6) break;
            const sport = sports.find(s => s.name === sportName);
            if (sport) {
                const comboKey = `${sport.name}-today`;
                if (recommendedCombinations.has(comboKey)) continue;
                
                const todaySlots = getAvailableSlots(sport.name, today, todayStr, todaysBookings);
                if (todaySlots.length > 0) {
                    result.push({ 
                        type: 'popular', 
                        title: `Most Popular Today (${todaySportCounts[sportName]} bookings)`, 
                        sport, 
                        timeSlot: todaySlots[0], 
                        date: today, 
                        dayLabel: 'Today' 
                    });
                    recommendedCombinations.add(comboKey);
                }
            }
        }
        
        // 2. "Filling Fast!" - Show sports with few slots remaining
        sports.forEach(sport => {
            if (result.length >= 10) return;
            const comboKey = `${sport.name}-filling-fast`;
            if (recommendedCombinations.has(comboKey)) return;

            const todaySlots = getAvailableSlots(sport.name, today, todayStr, todaysBookings);
            if (todaySlots.length > 0 && todaySlots.length <= 3) {
                result.push({ 
                    type: 'filling_fast', 
                    title: 'Filling Fast!', 
                    sport, 
                    timeSlot: todaySlots[0], 
                    date: today, 
                    dayLabel: 'Today' 
                });
                recommendedCombinations.add(comboKey);
            }
        });
        
        // 3. "Trending Overall" - Show sports with high overall bookings
        const overallSportCounts = allBookings
            .filter(b => b.status === 'Confirmed')
            .reduce((acc, booking) => {
                acc[booking.sport] = (acc[booking.sport] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);
        
        const sortedOverallSports = Object.keys(overallSportCounts)
            .sort((a, b) => overallSportCounts[b] - overallSportCounts[a]);
        
        for (const sportName of sortedOverallSports) {
            if (result.length >= 12) break;
            const sport = sports.find(s => s.name === sportName);
            if (sport) {
                const comboKey = `${sport.name}-overall`;
                if (recommendedCombinations.has(comboKey)) continue;
                
                const todaySlots = getAvailableSlots(sport.name, today, todayStr, todaysBookings);
                if (todaySlots.length > 0) {
                    result.push({ 
                        type: 'popular', 
                        title: `Overall Popular (${overallSportCounts[sportName]} total)`, 
                        sport, 
                        timeSlot: todaySlots[0], 
                        date: today, 
                        dayLabel: 'Today' 
                    });
                    recommendedCombinations.add(comboKey);
                }
            }
        }
        
        // 4. "Discover New Sports" - Recommend sports with fewer bookings for variety
        const lessPopularSports = sports
            .filter(sport => !recommendedCombinations.has(`${sport.name}-today`) && 
                           !recommendedCombinations.has(`${sport.name}-overall`) &&
                           !recommendedCombinations.has(`${sport.name}-filling-fast`))
            .slice(0, Math.max(0, 12 - result.length)); // Fill up to 12 recommendations
            
        for (const sport of lessPopularSports) {
            if (result.length >= 12) break;
            const todaySlots = getAvailableSlots(sport.name, today, todayStr, todaysBookings);
            if (todaySlots.length > 0) {
                result.push({ 
                    type: 'discover', 
                    title: 'Discover New Sport', 
                    sport, 
                    timeSlot: todaySlots[0], 
                    date: today, 
                    dayLabel: 'Today' 
                });
            }
        }
        
        // If we still don't have enough recommendations, let's add some more by relaxing the constraints
        if (result.length < 12) {
            // Add more "Filling Fast" recommendations without the strict slot limit
            sports.forEach(sport => {
                if (result.length >= 12) return;
                const comboKey = `${sport.name}-filling-fast-extra`;
                if (recommendedCombinations.has(comboKey)) return;

                const todaySlots = getAvailableSlots(sport.name, today, todayStr, todaysBookings);
                if (todaySlots.length > 0) {
                    result.push({ 
                        type: 'filling_fast', 
                        title: 'Available Today', 
                        sport, 
                        timeSlot: todaySlots[0], 
                        date: today, 
                        dayLabel: 'Today' 
                    });
                    recommendedCombinations.add(comboKey);
                }
            });
        }
        
        // If we still don't have enough, add some for tomorrow
        if (result.length < 12) {
            sports.forEach(sport => {
                if (result.length >= 12) return;
                const comboKey = `${sport.name}-tomorrow-extra`;
                if (recommendedCombinations.has(comboKey)) return;

                const tomorrowSlots = getAvailableSlots(sport.name, tomorrow, tomorrowStr, tomorrowsBookings);
                if (tomorrowSlots.length > 0) {
                    result.push({ 
                        type: 'discover', 
                        title: 'Available Tomorrow', 
                        sport, 
                        timeSlot: tomorrowSlots[0], 
                        date: tomorrow, 
                        dayLabel: 'Tomorrow' 
                    });
                    recommendedCombinations.add(comboKey);
                }
            });
        }
    } 
    // For regular users, show personalized recommendations
    else {
        // 1. "Your Usual" - User's favorite sport (suggest for today and tomorrow)
        const userBookings = allBookings.filter(b => b.bookedBy === user.name && b.status === 'Confirmed');
        if (userBookings.length > 0) {
            const sportCounts = userBookings.reduce((acc, booking) => {
                acc[booking.sport] = (acc[booking.sport] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);
            const mostBookedSportName = Object.keys(sportCounts).reduce((a, b) => sportCounts[a] > sportCounts[b] ? a : b);
            const sport = sports.find(s => s.name === mostBookedSportName);
            if (sport) {
                const comboKeyToday = `${sport.name}-today`;
                const comboKeyTomorrow = `${sport.name}-tomorrow`;
                
                const todaySlots = getAvailableSlots(sport.name, today, todayStr, todaysBookings);
                if (todaySlots.length > 0 && !recommendedCombinations.has(comboKeyToday)) {
                    result.push({ type: 'favorite', title: 'Your Usual', sport, timeSlot: todaySlots[0], date: today, dayLabel: 'Today' });
                    recommendedCombinations.add(comboKeyToday);
                }

                const tomorrowSlots = getAvailableSlots(sport.name, tomorrow, tomorrowStr, tomorrowsBookings);
                if (tomorrowSlots.length > 0 && !recommendedCombinations.has(comboKeyTomorrow)) {
                    result.push({ type: 'favorite', title: 'Plan Your Favorite', sport, timeSlot: tomorrowSlots[0], date: tomorrow, dayLabel: 'Tomorrow' });
                    recommendedCombinations.add(comboKeyTomorrow);
                }
            }
        }

        // 2. "Trending Now" - Most popular sport in last 7 days (suggest for today and tomorrow)
        const lastWeek = new Date();
        lastWeek.setDate(lastWeek.getDate() - 7);
        const recentBookings = allBookings.filter(b => new Date(b.date) >= lastWeek && b.status === 'Confirmed');
        if (recentBookings.length > 0) {
            const popularCounts = recentBookings.reduce((acc, booking) => {
                acc[booking.sport] = (acc[booking.sport] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);
            
            const popularSportName = Object.keys(popularCounts)
                .sort((a, b) => popularCounts[b] - popularCounts[a])[0];

            const sport = sports.find(s => s.name === popularSportName);
            if (sport) {
                const comboKeyToday = `${sport.name}-today`;
                const comboKeyTomorrow = `${sport.name}-tomorrow`;

                const todaySlots = getAvailableSlots(sport.name, today, todayStr, todaysBookings);
                if (todaySlots.length > 0 && !recommendedCombinations.has(comboKeyToday)) {
                    result.push({ type: 'popular', title: 'Trending Now', sport, timeSlot: todaySlots[0], date: today, dayLabel: 'Today' });
                    recommendedCombinations.add(comboKeyToday);
                }
                
                const tomorrowSlots = getAvailableSlots(sport.name, tomorrow, tomorrowStr, tomorrowsBookings);
                if (tomorrowSlots.length > 0 && !recommendedCombinations.has(comboKeyTomorrow)) {
                    result.push({ type: 'popular', title: 'Trending Tomorrow', sport, timeSlot: tomorrowSlots[0], date: tomorrow, dayLabel: 'Tomorrow' });
                    recommendedCombinations.add(comboKeyTomorrow);
                }
            }
        }

        // 3. "Filling Fast!" for Today
        sports.forEach(sport => {
            const comboKey = `${sport.name}-today`;
            if (recommendedCombinations.has(comboKey)) return;

            const todaySlots = getAvailableSlots(sport.name, today, todayStr, todaysBookings);
            if (todaySlots.length > 0 && todaySlots.length <= 2) {
                result.push({ type: 'filling_fast', title: 'Filling Fast!', sport, timeSlot: todaySlots[0], date: today, dayLabel: 'Today' });
                recommendedCombinations.add(comboKey);
            }
        });

        // 4. "Discover" - Sports user hasn't booked (suggest for today or tomorrow)
        const bookedSportSet = new Set(userBookings.map(b => b.sport));
        const discoverCandidates = sports.filter(s => !bookedSportSet.has(s.name));

        for (const sport of discoverCandidates) {
            if (result.length >= 8) break;
            const comboKeyToday = `${sport.name}-today`;
            const comboKeyTomorrow = `${sport.name}-tomorrow`;

            const todaySlots = getAvailableSlots(sport.name, today, todayStr, todaysBookings);
            if (todaySlots.length > 0 && !recommendedCombinations.has(comboKeyToday)) {
                result.push({ type: 'discover', title: 'Discover', sport, timeSlot: todaySlots[0], date: today, dayLabel: 'Today' });
                recommendedCombinations.add(comboKeyToday);
                continue;
            }

            const tomorrowSlots = getAvailableSlots(sport.name, tomorrow, tomorrowStr, tomorrowsBookings);
            if (tomorrowSlots.length > 0 && !recommendedCombinations.has(comboKeyTomorrow)) {
                result.push({ type: 'discover', title: 'Discover Tomorrow', sport, timeSlot: tomorrowSlots[0], date: tomorrow, dayLabel: 'Tomorrow' });
                recommendedCombinations.add(comboKeyTomorrow);
            }
        }
    }

    // For admin users, show more recommendations since they don't book slots themselves
    const maxRecommendations = user.role === 'admin' ? 12 : 8;
    return result.slice(0, maxRecommendations); // Return up to 8 (users) or 12 (admins) diverse recommendations
  }, [allBookings, user, sports, allUsers]);
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const scroll = (direction: 'left' | 'right') => {
      if (scrollContainerRef.current) {
          const scrollAmount = direction === 'left' ? -300 : 300;
          scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
  };

  if (recommendations.length === 0) return null;

  const typeDetails = {
    favorite: { 
        icon: <StarIcon className="w-5 h-5 text-yellow-400" />, 
        color: "border-yellow-500/50",
        tooltip: "This is one of your most booked sports."
    },
    popular: { 
        icon: <TrophyIcon className="w-5 h-5 text-orange-400" />, 
        color: "border-orange-500/50",
        tooltip: "This sport is trending among all users right now."
    },
    filling_fast: { 
        icon: <FireIcon className="w-5 h-5 text-red-400" />, 
        color: "border-red-500/50",
        tooltip: "Very few slots are left for this sport today. Book soon!"
    },
    discover: { 
        icon: <SparklesIcon className="w-5 h-5 text-violet-400" />, 
        color: "border-violet-500/50",
        tooltip: "Try something new! You haven't booked this sport before."
    },
  };

  return (
    <div className="animate-fade-in-scale">
        <h3 className="text-2xl font-bold text-white mb-4">Quick Suggestions</h3>
        <div className="relative group">
            <button onClick={() => scroll('left')} className="absolute -left-4 top-1/2 -translate-y-1/2 z-20 bg-slate-800/80 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hidden md:block" aria-label="Scroll left"><ChevronLeftIcon className="w-6 h-6"/></button>
            <div ref={scrollContainerRef} className="flex overflow-x-auto space-x-4 pb-2 scroll-smooth" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {recommendations.map((rec, index) => {
                    // Get users who have booked this sport recently
                    const recentBookingsForSport = allBookings
                      .filter(b => b.sport === rec.sport.name && b.status === 'Confirmed')
                      .slice(0, 3); // Limit to 3 users for display
                    
                    // Get unique users with profile pictures
                    const usersWithProfilePics = recentBookingsForSport
                      .map(b => userMap[b.bookedBy.toLowerCase()])
                      .filter(Boolean) as User[];
                    
                    return (
                        <div key={index} className={`flex-shrink-0 w-72 rounded-2xl overflow-hidden shadow-lg border-2 border-slate-700 bg-slate-800 transition-transform transform hover:-translate-y-1 ${typeDetails[rec.type].color}`}>
                            <div className="relative h-32">
                                <img src={rec.sport.imageUrl} alt={rec.sport.name} className="w-full h-full object-cover"/>
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-800 via-slate-800/50 to-transparent"></div>
                                <div className="absolute bottom-2 left-4">
                                    <h4 className="text-xl font-bold text-white">{rec.sport.name}</h4>
                                </div>
                            </div>
                            <div className="p-4 pt-2">
                                <div className="flex items-center space-x-2 text-sm text-blue-200 mb-3" title={typeDetails[rec.type].tooltip}>
                                    {typeDetails[rec.type].icon}
                                    <span>{rec.title}</span>
                                </div>
                                
                                {/* Show profile pictures of users who booked this sport */}
                                {usersWithProfilePics.length > 0 && (
                                    <div className="mb-3">
                                        <p className="text-blue-300 text-xs mb-1">Booked by:</p>
                                        <div className="flex -space-x-2">
                                            {usersWithProfilePics.slice(0, 3).map((user, idx) => (
                                                user.profilePic ? (
                                                    <img 
                                                        key={idx}
                                                        src={user.profilePic} 
                                                        alt={user.name} 
                                                        className="w-8 h-8 rounded-full object-cover border-2 border-cyan-400"
                                                        title={user.name}
                                                    />
                                                ) : (
                                                    <div 
                                                        key={idx}
                                                        className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center border-2 border-cyan-400"
                                                        title={user.name}
                                                    >
                                                        <span className="text-cyan-400 text-xs font-bold">
                                                            {user.name.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                )
                                            ))}
                                            {recentBookingsForSport.length > 3 && (
                                                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center border-2 border-slate-600">
                                                    <span className="text-slate-300 text-xs font-bold">
                                                        +{recentBookingsForSport.length - 3}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                                
                                <p className="text-blue-300 text-sm">Next available slot:</p>
                                <p className="font-bold text-white text-lg mb-4">{rec.dayLabel} at {rec.timeSlot}</p>
                                <button
                                    onClick={() => onBook(rec.sport, rec.date)}
                                    className="w-full bg-cyan-600 text-white font-bold py-2 px-4 rounded-md hover:bg-cyan-700 transition-colors"
                                >
                                    Book Now
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
            <button onClick={() => scroll('right')} className="absolute -right-4 top-1/2 -translate-y-1/2 z-20 bg-slate-800/80 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hidden md:block" aria-label="Scroll right"><ChevronRightIcon className="w-6 h-6"/></button>
        </div>
    </div>
  );
};

export default Recommendations;