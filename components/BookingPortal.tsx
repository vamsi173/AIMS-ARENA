
import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Booking, Notification as NotificationInterface, User, Sport, SportEvent, NotificationType, BadgeType } from '../types';
import { TIME_SLOTS, POINTS_PER_BOOKING, BADGE_MILESTONES } from '../constants';
import { generateConfirmationMessage } from '../services/geminiService';
import * as db from '../services/dbService';
import { logActivity } from '../services/activityLogService';
import Notification from './Notification';
import BookingModal from './BookingModal';
import Calendar from './Calendar';
import { Chatbot } from './Chatbot';
import MyBookings from './MyBookings';
import AlreadyBooked from './AlreadyBooked';
import Dashboard from './Dashboard';
import AdminPage from './AdminPage';
import EventsPage from './EventsPage';
import { CalendarIcon, PlayIcon, UserCircleIcon } from './IconComponents';
import Sidebar from './Sidebar';
import AchievementsPage from './AchievementsPage';
import CollegeAchievementsPage from './CollegeAchievementsPage';
import Footer from './Footer';
import HeroHeader from './HeroHeader';
import Recommendations from './RecommendationCard';
import GamificationTracker from './GamificationTracker';
import Leaderboard from './Leaderboard';
import Confetti from './Confetti';
import SkeletonLoader from './SkeletonLoader';
import AchievementModal from './AchievementModal';
import Lightbox from './Lightbox';
import MyBookingsPage from './MyBookingsPage';
import ProfilePage from './ProfilePage';
import FeedbackPage from './FeedbackPage';

type ViewType = 'booking' | 'dashboard' | 'events' | 'admin' | 'my-bookings' | 'achievements' | 'college-achievements' | 'profile' | 'feedback';

interface BookingPortalProps {
  user: User;
  onLogout: () => void;
  setCurrentUser: (user: User) => void;
}

const parseSlotStartHour = (slot: string): number => {
    const timePart = slot.split(' ')[0];
    const ampmPart = slot.split(' ')[1];
    let [hours] = timePart.split(':').map(Number);

    if (ampmPart.toUpperCase() === 'PM' && hours < 12) {
        hours += 12;
    }
    if (ampmPart.toUpperCase() === 'AM' && hours === 12) { // Handle 12 AM (midnight)
        hours = 0;
    }
    return hours;
};

const BookingPortal: React.FC<BookingPortalProps> = ({ user, onLogout, setCurrentUser }) => {
  const [sports, setSports] = useState<Sport[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [notification, setNotification] = useState<NotificationInterface | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(true);
  
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedSport, setSelectedSport] = useState<Sport | null>(null);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [view, setView] = useState<ViewType>('booking');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const [unlockedBadge, setUnlockedBadge] = useState<BadgeType | null>(null);
  const [isAchievementModalOpen, setIsAchievementModalOpen] = useState(false);
  const remindersSentRef = useRef<Set<string>>(new Set());
  
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxContent, setLightboxContent] = useState<{ url: string; type: 'image' | 'video' } | null>(null);
  
  const showNotification = useCallback((message: string, type: NotificationType) => {
    setNotification({ id: Date.now(), message, type });
  }, []);

  // Load all data from the database service on component mount
  useEffect(() => {
    const loadData = async () => {
        setIsDataLoading(true);
        try {
            const [sportsData, eventsData, bookingsData, usersData] = await Promise.all([
                db.getSports(),
                db.getEvents(),
                db.getBookings(),
                db.getAllUsers() // Fetch all users
            ]);
            console.log('Data loaded:', { sportsData, eventsData, bookingsData, usersData });
            setSports(sportsData);
            setEvents(eventsData);
            setUsers(usersData); // Set users data
            // Handle legacy bookings without a status
            const loadedBookings = bookingsData.map(b => ({ ...b, status: b.status || 'Confirmed' }));
            setBookings(loadedBookings);
        } catch (error) {
            console.error("Failed to load app data", error);
            showNotification("Could not load app data. Please refresh.", "error");
        } finally {
            setIsDataLoading(false);
        }
    };
    loadData();
  }, [showNotification]);

  useEffect(() => {
    // This effect manages body classes for page-specific styles
    if (view === 'feedback') {
        document.body.classList.add('feedback-view');
        // The feedback page has its own gradient, so we remove the default one
        document.body.classList.remove('dynamic-background');
    } else {
        document.body.classList.remove('feedback-view');
        document.body.classList.add('dynamic-background');
    }
  }, [view]);
  
  const confirmedBookings = useMemo(() => bookings.filter(b => b.status === 'Confirmed'), [bookings]);

  // Effect for checking and sending booking reminders
  useEffect(() => {
    if (isDataLoading) return;
    const intervalId = setInterval(() => {
        const now = new Date();
        const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

        const myConfirmedBookings = confirmedBookings.filter(b => b.bookedBy === user.name && b.department === user.department);

        myConfirmedBookings.forEach(booking => {
            if (remindersSentRef.current.has(booking.id)) {
                return;
            }

            const slotStartHour = parseSlotStartHour(booking.timeSlot);
            const dateParts = booking.date.split('-').map(Number);
            const bookingStartTime = new Date(dateParts[0], dateParts[1] - 1, dateParts[2], slotStartHour);

            if (bookingStartTime > now && bookingStartTime <= oneHourFromNow) {
                showNotification(
                    `Reminder: Your booking for ${booking.sport} is in about an hour!`,
                    'info'
                );
                remindersSentRef.current.add(booking.id);
            }
        });
    }, 60000); // Check every minute

    return () => clearInterval(intervalId);
  }, [confirmedBookings, user.name, user.department, showNotification, isDataLoading]);

  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  const contextString = useMemo(() => {
    // Get current time in IST
    const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const currentHour = nowIST.getHours();
    
    // Get today's date in YYYY-MM-DD format
    const today = new Date();
    const todayString = formatDate(today);
    
    // Add information about past time slots on the current date
    let context = "Here is a list of all current bookings. Use this to determine availability. You MUST NOT reveal the name of the person who booked a slot to other users.\n\n";
    
    // Add past time slots information for today
    context += `IMPORTANT: For today's date (${todayString}), time slots that have already ended are not available for booking. Current time is ${currentHour}:00 IST. Time slots end at the next hour (e.g., 3:00 PM slot ends at 4:00 PM).\n\n`;
    
    if (confirmedBookings.length === 0) {
        context += "There are currently no bookings in the system. All slots for all dates are available.";
        return context;
    }
    
    // Group bookings by date
    const bookingsByDate: { [key: string]: string[] } = {};
    confirmedBookings.forEach(booking => {
        if (!bookingsByDate[booking.date]) {
            bookingsByDate[booking.date] = [];
        }
        bookingsByDate[booking.date].push(`- ${booking.sport} at ${booking.timeSlot} (Booked by ${booking.bookedBy})`);
    });

    const sortedDates = Object.keys(bookingsByDate).sort();

    for (const date of sortedDates) {
        context += `Date: ${date}\n`;
        context += bookingsByDate[date].join('\n');
        context += `\n\n`;
    }
    return context;
  }, [confirmedBookings]);

  const isViewingPastDate = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const normalizedSelectedDate = new Date(selectedDate);
    normalizedSelectedDate.setHours(0, 0, 0, 0);

    return normalizedSelectedDate < today;
  }, [selectedDate]);
  
  const bookingsForSelectedDate = useMemo(() => confirmedBookings.filter(b => b.date === formatDate(selectedDate)), [confirmedBookings, selectedDate]);

  const triggerConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 4000); // Confetti lasts for 4 seconds
  };
  
  const handleCloseAchievementModal = () => {
    setIsAchievementModalOpen(false);
    setUnlockedBadge(null);
  };

  const handleGamification = useCallback(async (updatedBookings: Booking[]) => {
      console.log('handleGamification called with:', updatedBookings);
      const myTotalBookings = updatedBookings.filter(b => b.bookedBy === user.name && b.status === 'Confirmed').length;
      console.log('My total confirmed bookings:', myTotalBookings);
      let newBadges = [...user.badges];
      
      const newPoints = (user.points || 0) + POINTS_PER_BOOKING;
      console.log('Old points:', user.points, 'New points:', newPoints);

      // Check for new badge
      const milestone = Object.keys(BADGE_MILESTONES).map(Number).find(m => m === myTotalBookings);
      if (milestone) {
          const badgeEarned = BADGE_MILESTONES[milestone];
          if (!user.badges.includes(badgeEarned)) {
              newBadges.push(badgeEarned);
              
              setUnlockedBadge(badgeEarned);
              setIsAchievementModalOpen(true);
              
              const badgeIcon = badgeEarned === BadgeType.Bronze ? '🥉' : badgeEarned === BadgeType.Silver ? '🥈' : '🥇';
              showNotification(`Achievement Unlocked: ${badgeEarned} Badge! ${badgeIcon}`, 'success');
              triggerConfetti(); // Trigger confetti ONLY for achievements
          }
      }
      
      const updatedUser: User = {
          ...user,
          points: newPoints,
          badges: newBadges,
      };
      
      console.log('Updating user with new points and badges:', updatedUser);

      setCurrentUser(updatedUser);
      console.log('User state updated in UI');
      await db.updateUser(updatedUser);
      console.log('User updated in database');
  }, [user, showNotification, setCurrentUser]);

  const handleOpenVideo = useCallback((e: React.MouseEvent, sport: Sport) => {
    e.stopPropagation(); // Prevents the booking modal from opening
    if (sport.videoUrl) {
        setLightboxContent({ url: sport.videoUrl, type: 'video' });
        setIsLightboxOpen(true);
    }
  }, []);

  const handleCloseLightbox = useCallback(() => {
      setIsLightboxOpen(false);
      setLightboxContent(null);
  }, []);

  const handleSportSelect = (sport: Sport, date?: Date) => {
    // If a date is passed (from recommendations), update the main selectedDate
    if (date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const normalizedDate = new Date(date);
        normalizedDate.setHours(0, 0, 0, 0);

        if (normalizedDate < today) {
            return; // Safety check for past dates from recommendations
        }
        setSelectedDate(date);
    } else if (isViewingPastDate) {
        // If no date is passed (from main grid), respect the current view's date
        return; 
    }
    setSelectedSport(sport);
    setIsBookingModalOpen(true);
  };
  
  const handleCloseModal = useCallback(() => {
      setIsBookingModalOpen(false);
      setSelectedSport(null);
  }, []);
  
  const handleDateChange = (date: Date) => {
      setSelectedDate(date);
      setIsCalendarOpen(false);
  }

  const handleSaveSport = useCallback(async (sportData: { name: string; imageUrl: string; venue: string; }, idToEdit?: string) => {
    let updatedSports: Sport[];
    if (idToEdit) { // Editing existing sport
        updatedSports = sports.map(s => s.id === idToEdit ? { ...s, ...sportData } : s);
        showNotification(`Successfully updated ${sportData.name}!`, 'success');
    } else { // Adding new sport
        const newSport: Sport = {
            id: sportData.name.toLowerCase().replace(/\s+/g, '-'),
            ...sportData,
            videoUrl: undefined, // Cannot add video URL from this modal
        };
        if (sports.some(s => s.id === newSport.id || s.name.toLowerCase() === newSport.name.toLowerCase())) {
            showNotification('A sport with this name already exists.', 'error');
            return;
        }
        updatedSports = [...sports, newSport];
        showNotification(`Successfully added ${newSport.name}!`, 'success');
    }
    setSports(updatedSports);
    await db.saveSports(updatedSports);
  }, [sports, showNotification]);

  const handleDeleteSport = useCallback(async (sportId: string) => {
    const updatedSports = sports.filter(s => s.id !== sportId);
    setSports(updatedSports);
    await db.saveSports(updatedSports);
    showNotification('Sport deleted successfully.', 'success');
  }, [sports, showNotification]);

  const handleSaveEvent = useCallback(async (eventData: Omit<SportEvent, 'id'>, idToEdit?: string) => {
    let updatedEvents: SportEvent[];
    if (idToEdit) {
        updatedEvents = events.map(e => e.id === idToEdit ? { ...e, ...eventData, id: idToEdit } : e);
        showNotification(`Event "${eventData.name}" updated successfully!`, 'success');
    } else {
        const newEvent: SportEvent = {
            id: crypto.randomUUID(),
            ...eventData
        };
        updatedEvents = [...events, newEvent];
        showNotification(`Event "${newEvent.name}" added successfully!`, 'success');
    }
    setEvents(updatedEvents);
    await db.saveEvents(updatedEvents);
  }, [events, showNotification]);

  const handleDeleteEvent = useCallback(async (eventId: string) => {
    const updatedEvents = events.filter(e => e.id !== eventId);
    setEvents(updatedEvents);
    await db.saveEvents(updatedEvents);
    showNotification('Event deleted successfully.', 'success');
  }, [events, showNotification]);

  const handleBotBooking = useCallback(async (action: any) => {
    if (action.action !== 'book' || !action.sport || !action.timeSlot || !action.date) {
        return;
    }

    const { sport: sportName, timeSlot, date: dateString } = action;

    const sportToBook = sports.find(s => s.name === sportName);
    if (!sportToBook) {
        showNotification(`The sport "${sportName}" does not exist.`, "error");
        return;
    }

    // Validate date format and ensure it's not in the past
    const dateParts = dateString.split('-').map(Number);
    if (dateParts.length !== 3 || isNaN(dateParts[0]) || isNaN(dateParts[1]) || isNaN(dateParts[2])) {
        showNotification("The booking date provided by the assistant was invalid.", "error");
        return;
    }
    const bookingDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (bookingDate < today) {
        showNotification("Sorry, bookings cannot be made for past dates.", "error");
        return;
    }
    
    // Additional check for past time slots on the current date
    const isToday = bookingDate.toDateString() === today.toDateString();
    if (isToday) {
        // Get current time in IST
        const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
        const currentHour = nowIST.getHours();
        
        // Parse the time slot to check if it's in the past
        // For a slot like "03:00 PM - 04:00 PM", it should not be available after 4:00 PM
        const slotStartHour = parseSlotStartHour(timeSlot);
        const slotEndHour = slotStartHour + 1; // Assuming 1-hour slots
        
        if (slotEndHour <= currentHour) {
            showNotification("Sorry, bookings cannot be made for past time slots.", "error");
            return;
        }
    }
    
    const isSlotTaken = confirmedBookings.some(b => b.sport === sportToBook.name && b.timeSlot === timeSlot && b.date === dateString);
    if (isSlotTaken) {
      showNotification(`This slot for ${sportToBook.name} is already booked on ${dateString}.`, "error");
      return;
    }
    
    setIsLoading(true);
    
    const newBooking: Booking = {
        id: crypto.randomUUID(), date: dateString, department: user.department,
        bookedBy: user.name, timeSlot, sport: sportToBook.name, status: 'Confirmed'
    };
    
    const updatedBookings = [...bookings, newBooking].sort((a, b) => {
        if (a.date < b.date) return -1;
        if (a.date > b.date) return 1;
        return TIME_SLOTS.indexOf(a.timeSlot) - TIME_SLOTS.indexOf(b.timeSlot);
    });

    // Save bookings immediately without waiting for confirmation message
    setBookings(updatedBookings);
    await db.saveBookings(updatedBookings);
    await handleGamification(updatedBookings);
    
    // Generate confirmation message asynchronously (non-blocking)
    generateConfirmationMessage(user.department, timeSlot, sportToBook.name)
      .then(confirmationMessage => {
        showNotification(confirmationMessage, "success");
      })
      .catch(error => {
        console.error("Failed to generate confirmation message:", error);
        showNotification(`Slot for ${timeSlot} for ${sportToBook.name} booked successfully for ${user.department}! Have a great time!`, "success");
      });
    
    await logActivity(user.name, user.department, 'Slot Booked (Bot)', `${sportToBook.name} for ${timeSlot} on ${dateString}`);
    setIsLoading(false);

  }, [bookings, user, sports, showNotification, handleGamification, confirmedBookings]);

  const handleCancelBooking = useCallback(async (bookingId: string) => {
    const bookingToCancel = bookings.find(b => b.id === bookingId);
    if (bookingToCancel) {
      await logActivity(user.name, user.department, 'Booking Cancelled', `${bookingToCancel.sport} for ${bookingToCancel.timeSlot} on ${bookingToCancel.date}`);
    }
    const updatedBookings = bookings.map(b => b.id === bookingId ? { ...b, status: 'Cancelled' as const } : b);
    setBookings(updatedBookings);
    await db.saveBookings(updatedBookings);
    showNotification("Your booking has been successfully cancelled.", "success");
  }, [bookings, showNotification, user.name, user.department]);
  
  const handleBotCancellation = useCallback(async (action: any) => {
    if (action.action !== 'cancel' || !action.sport || !action.timeSlot || !action.date) {
        return;
    }

    const { sport, timeSlot, date } = action;

    const bookingToCancel = bookings.find(b => 
        b.sport === sport &&
        b.timeSlot === timeSlot &&
        b.date === date &&
        b.bookedBy === user.name &&
        b.department === user.department &&
        b.status === 'Confirmed'
    );

    if (bookingToCancel) {
        await handleCancelBooking(bookingToCancel.id);
    } else {
        showNotification(`I couldn't find a confirmed booking for ${sport} at ${timeSlot} on ${date} to cancel.`, "error");
    }
  }, [bookings, user.name, user.department, handleCancelBooking, showNotification]);

  const handleBotAction = (action: any) => {
    if (action.action === 'book') {
        handleBotBooking(action);
    } else if (action.action === 'cancel') {
        handleBotCancellation(action);
    }
  };


  const handleBooking = useCallback(async (sport: Sport, timeSlot: string): Promise<boolean> => {
    if (!sport || !timeSlot) {
      showNotification("Sport and time slot are required.", "error");
      return false;
    }

    const formattedDate = formatDate(selectedDate);
    console.log('Checking slot availability for:', { sport: sport.name, timeSlot, date: formattedDate });
    console.log('Current confirmed bookings:', confirmedBookings);
    
    const isSlotTaken = confirmedBookings.some(b => b.sport === sport.name && b.timeSlot === timeSlot && b.date === formattedDate);
    console.log('Is slot taken?', isSlotTaken);
    
    if (isSlotTaken) {
      showNotification(`This slot for ${sport.name} is already booked on this date.`, "error");
      handleCloseModal(); // Close modal immediately for this specific error
      return false;
    }
    
    setIsLoading(true);
    
    const newBooking: Booking = {
      id: crypto.randomUUID(), date: formattedDate, department: user.department,
      bookedBy: user.name, timeSlot, sport: sport.name, status: 'Confirmed'
    };
    
    console.log('Creating new booking:', newBooking);
    
    const updatedBookings = [...bookings, newBooking].sort((a, b) => {
      if (a.date < b.date) return -1;
      if (a.date > b.date) return 1;
      return TIME_SLOTS.indexOf(a.timeSlot) - TIME_SLOTS.indexOf(b.timeSlot);
    });

    // Save bookings immediately without waiting for confirmation message
    console.log('Saving updated bookings:', updatedBookings);
    setBookings(updatedBookings);
    await db.saveBookings(updatedBookings);
    console.log('Bookings saved to database');
    
    console.log('Calling handleGamification with updated bookings');
    await handleGamification(updatedBookings);
    console.log('Gamification handled');
    
    // Generate confirmation message asynchronously (non-blocking)
    generateConfirmationMessage(user.department, timeSlot, sport.name)
      .then(confirmationMessage => {
        showNotification(confirmationMessage, "success");
      })
      .catch(error => {
        console.error("Gemini confirmation message failed:", error);
        showNotification(`Slot for ${timeSlot} for ${sport.name} booked successfully for ${user.department}! Have a great time!`, "success");
      });
    
    await logActivity(user.name, user.department, 'Slot Booked', `${sport.name} for ${timeSlot} on ${formattedDate}`);

    setIsLoading(false);
    return true; // Indicate success to the modal
  }, [bookings, user, selectedDate, showNotification, handleGamification, handleCloseModal, confirmedBookings]);
  
  const handleNavigate = (targetView: ViewType) => {
      if (targetView === 'admin' && user.role !== 'admin') return;
      setView(targetView);
  };

  const myUpcomingBookings = bookings
    .filter(b => b.bookedBy === user.name && b.department === user.department && b.status === 'Confirmed')
    .filter(b => {
      const bookingDate = new Date(b.date);
      const slotEndHour = parseSlotStartHour(b.timeSlot) + 1;
      bookingDate.setHours(slotEndHour);
      return bookingDate >= new Date();
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime() || TIME_SLOTS.indexOf(a.timeSlot) - TIME_SLOTS.indexOf(b.timeSlot));


  const formattedSelectedDate = selectedDate.toLocaleDateString('en-IN', {
      weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Asia/Kolkata'
  });

  const getSportAvailabilityStatus = (sportName: string) => {
      // Count how many time slots are booked for this sport on the selected date
      const slotsBooked = bookingsForSelectedDate.filter(b => b.sport === sportName).length;
      const totalSlots = TIME_SLOTS.length;
      const percentage = (slotsBooked / totalSlots) * 100;
      if (percentage === 0) return 'available'; // Green
      if (percentage <= 60) return 'available'; // Green
      if (percentage <= 99) return 'busy'; // Yellow
      return 'full'; // Red
  };

  const renderContent = () => {
    console.log('Rendering content for view:', view);
    console.log('Current user:', user);
    console.log('All bookings:', bookings);
    switch(view) {
        case 'dashboard':
            return <Dashboard sports={sports} bookings={confirmedBookings} onBack={() => setView('booking')} />;
        case 'admin':
            return user.role === 'admin' ? <AdminPage sports={sports} bookings={bookings} onBack={() => setView('booking')} onSaveSport={handleSaveSport} onDeleteSport={handleDeleteSport} /> : null;
        case 'events':
            return <EventsPage user={user} events={events} sports={sports} onBack={() => setView('booking')} onSaveEvent={handleSaveEvent} onDeleteEvent={handleDeleteEvent} />;
        case 'achievements':
            // Make sure we're filtering bookings correctly for the current user (case-insensitive)
            console.log('Achievements Page - Filtering bookings for user:', user.name, 'department:', user.department);
            const userBookings = bookings.filter(b => {
                const nameMatch = b.bookedBy.toLowerCase() === user.name.toLowerCase();
                const deptMatch = b.department === user.department;
                const match = nameMatch && deptMatch;
                console.log('Booking:', b, 'Name match?', nameMatch, 'Dept match?', deptMatch, 'Overall match?', match);
                return match;
            });
            console.log('Achievements Page - Filtered user bookings:', userBookings);
            // Even if there are no bookings, we should still render the page with empty data
            return <AchievementsPage user={user} allUserBookings={userBookings} />;
        case 'college-achievements':
            return <CollegeAchievementsPage />;
        case 'my-bookings':
            // Make sure we're filtering bookings correctly for the current user (case-insensitive)
            console.log('My Bookings Page - Filtering bookings for user:', user.name, 'department:', user.department);
            const allUserBookings = bookings.filter(b => {
                const nameMatch = b.bookedBy.toLowerCase() === user.name.toLowerCase();
                const deptMatch = b.department === user.department;
                const match = nameMatch && deptMatch;
                console.log('Booking:', b, 'Name match?', nameMatch, 'Dept match?', deptMatch, 'Overall match?', match);
                return match;
            });
            console.log('My Bookings Page - Filtered user bookings:', allUserBookings);
            // Even if there are no bookings, we should still render the page with empty data
            return <MyBookingsPage user={user} allUserBookings={allUserBookings} sports={sports} onCancelBooking={handleCancelBooking} />;
        case 'profile':
            return <ProfilePage 
              user={user} 
              onLogout={onLogout} 
              onUpdateUser={(updatedUser) => {
                console.log('BookingPortal: Received user update from ProfilePage', updatedUser);
                setCurrentUser(updatedUser);
              }} 
            />;
        case 'feedback':
            return <FeedbackPage user={user} showNotification={showNotification} />;
        case 'booking':
        default:
            return (
                <div className="animate-fade-in-scale space-y-12">
                   <HeroHeader />
                    
                    {/* Suggestions Block */}
                    {!isDataLoading && (
                        <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10">
                            <Recommendations allBookings={bookings} user={user} sports={sports} allUsers={users} onBook={handleSportSelect}/>
                        </div>
                    )}
                   
                    {/* All Sports Block */}
                    <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10 space-y-8">
                        <div className="relative text-center">
                            <div className="flex items-center justify-center gap-4">
                                <h2 className="text-3xl font-bold text-white">Choose a Sport</h2>
                                <button onClick={() => setIsCalendarOpen(prev => !prev)} className="p-2 rounded-full hover:bg-blue-800 transition-colors" aria-label="Open calendar">
                                    <CalendarIcon className="w-8 h-8 text-cyan-400" />
                                </button>
                            </div>
                            <p className="text-blue-300 mt-2">Booking for: <span className="font-bold text-white">{formattedSelectedDate}</span></p>
                            {isCalendarOpen && <Calendar selectedDate={selectedDate} onDateChange={handleDateChange} onClose={() => setIsCalendarOpen(false)} />}
                        </div>

                        {isViewingPastDate && (
                            <div className="bg-yellow-900/50 border border-yellow-600 text-yellow-300 p-4 rounded-xl text-center text-base shadow-lg animate-fade-in-scale">
                                <p><span className="font-bold">View-Only Mode:</span> You are looking at a past date. Bookings are disabled.</p>
                            </div>
                        )}
                         
                         {isDataLoading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {Array.from({ length: 8 }).map((_, i) => <SkeletonLoader key={i} className="h-64 rounded-2xl" />)}
                            </div>
                         ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {sports.map(sport => {
                                    const availability = getSportAvailabilityStatus(sport.name);
                                    const glowClasses = {
                                        'available': 'shadow-green-500/30 hover:shadow-green-400/50 border-green-500/50',
                                        'busy': 'shadow-yellow-500/30 hover:shadow-yellow-400/50 border-yellow-500/50',
                                        'full': 'shadow-red-500/30 hover:shadow-red-400/50 border-red-500/50'
                                    };
                                    return (
                                        <div key={sport.id} onClick={() => handleSportSelect(sport)} className={`group relative rounded-2xl overflow-hidden shadow-lg transition-all duration-300 transform border-2 ${isViewingPastDate ? 'cursor-not-allowed opacity-60 grayscale' : `cursor-pointer hover:-translate-y-1.5 ${glowClasses[availability]}`}`}>
                                            <img src={sport.imageUrl} alt={sport.name} className="w-full h-56 sm:h-64 object-cover transition-transform duration-300 group-hover:scale-110" />
                                            
                                            {sport.videoUrl && !isViewingPastDate && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                    <button
                                                        onClick={(e) => handleOpenVideo(e, sport)}
                                                        className="bg-white/30 backdrop-blur-sm rounded-full w-16 h-16 flex items-center justify-center transform transition-transform group-hover:scale-110"
                                                        aria-label={`Play video preview for ${sport.name}`}
                                                    >
                                                        <PlayIcon className="w-10 h-10 text-white" />
                                                    </button>
                                                </div>
                                            )}

                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                                            <div className="absolute bottom-0 left-0 p-4"><h3 className="text-xl sm:text-2xl font-bold text-white">{sport.name}</h3></div>
                                        </div>
                                    )
                                })}
                            </div>
                         )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {isDataLoading ? (
                            <>
                                <SkeletonLoader className="h-28 rounded-2xl" />
                                <SkeletonLoader className="h-28 rounded-2xl" />
                            </>
                        ) : (
                            <>
                                <GamificationTracker allBookings={confirmedBookings} user={user} />
                                <Leaderboard allBookings={confirmedBookings} allUsers={users} />
                            </>
                        )}
                    </div>

                    <div className="mt-16">
                         {isDataLoading ? (
                             <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10">
                                 <h2 className="text-2xl font-bold mb-6 text-white"><SkeletonLoader className="h-8 w-48 rounded-md" /></h2>
                                 <div className="space-y-4">
                                    <SkeletonLoader className="h-20 rounded-lg" />
                                    <SkeletonLoader className="h-20 rounded-lg" />
                                    <SkeletonLoader className="h-20 rounded-lg" />
                                 </div>
                             </div>
                         ) : (
                            <MyBookings bookings={myUpcomingBookings} onCancel={handleCancelBooking} sports={sports} />
                         )}
                    </div>
                </div>
            );
    }
  };

  return (
    <div className="text-white font-sans flex h-screen bg-transparent">
      <Sidebar user={user} onNavigate={handleNavigate} currentView={view} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} onLogout={onLogout} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className={`flex-1 overflow-x-hidden overflow-y-auto ${view === 'feedback' ? 'feedback-background' : ''}`}>
            <div className="container mx-auto px-6 py-8">
                <div className="relative flex justify-end items-center mb-6">
                    <div className="bg-slate-900/70 backdrop-blur-sm p-2 px-4 rounded-full shadow-lg border border-white/10 text-sm flex items-center space-x-3">
                        {user.profilePic ? (
                            <img 
                                src={user.profilePic} 
                                alt={user.name} 
                                className="w-8 h-8 rounded-full object-cover border-2 border-cyan-400"
                            />
                        ) : (
                            <UserCircleIcon className="w-6 h-6 text-cyan-400" />
                        )}
                        <span className="text-slate-300">
                            Welcome, <span className="font-bold text-white">{user.name}</span>
                            <span className={`ml-1.5 font-semibold capitalize ${user.role === 'admin' ? 'text-green-400' : 'text-cyan-400'}`}>
                                ({user.role})
                            </span>
                        </span>
                    </div>
                </div>
                {renderContent()}
            </div>
            <Footer />
        </main>
      </div>
      
      <BookingModal isOpen={isBookingModalOpen} onClose={handleCloseModal} sport={selectedSport} bookings={bookingsForSelectedDate} onBook={handleBooking} isLoading={isLoading} selectedDate={selectedDate} />
      {notification && <Notification message={notification.message} type={notification.type} onClose={() => setNotification(null)} />}
      <Chatbot contextString={contextString} onBotAction={handleBotAction} sports={sports} userName={user.name} />
      <Confetti isVisible={showConfetti} />
      <AchievementModal
        isOpen={isAchievementModalOpen}
        onClose={handleCloseAchievementModal}
        badge={unlockedBadge}
      />
      <Lightbox
        isOpen={isLightboxOpen}
        onClose={handleCloseLightbox}
        url={lightboxContent?.url || null}
        type={lightboxContent?.type || null}
      />
      <style>{`@keyframes fade-in-scale { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } } .animate-fade-in-scale { animation: fade-in-scale 0.5s ease-out forwards; }`}</style>
    </div>
  );
};

export default BookingPortal;
