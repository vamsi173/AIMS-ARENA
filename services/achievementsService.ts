import { User, Booking, BadgeType } from '../types';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  isUnlocked: boolean;
  unlocksAt?: number;
  progress?: number;
  icon: string; // emoji
}

export const getAchievements = (user: User, allUserBookings: Booking[]): Achievement[] => {
  // Add a check to ensure allUserBookings is defined
  console.log('getAchievements called with:', { user, allUserBookings });
  if (!allUserBookings) {
    console.warn('allUserBookings is undefined or null, defaulting to empty array');
    allUserBookings = [];
  }
  
  const confirmedBookings = allUserBookings.filter(b => b.status === 'Confirmed');
  const totalBookings = confirmedBookings.length;
  console.log('Confirmed bookings count:', totalBookings);
  
  const achievementsList: Omit<Achievement, 'isUnlocked' | 'progress'>[] = [
    { id: 'first_booking', name: 'First Step', description: 'Make your first booking.', unlocksAt: 1, icon: '🏅' },
    { id: 'five_bookings', name: 'Getting Started', description: 'Make 5 total bookings.', unlocksAt: 5, icon: '🥉' },
    { id: 'ten_bookings', name: 'Regular Player', description: 'Make 10 total bookings.', unlocksAt: 10, icon: '🥈' },
    { id: 'twenty_bookings', name: 'Sports Enthusiast', description: 'Make 20 total bookings.', unlocksAt: 20, icon: '🥇' },
    { id: 'cricket_lover', name: 'Cricket Fan', description: 'Book Cricket 5 times.', unlocksAt: 5, icon: '🏏' },
    { id: 'football_lover', name: 'Football Fan', description: 'Book Football 5 times.', unlocksAt: 5, icon: '⚽' },
  ];

  const getSportBookingCount = (sportName: string) => {
    return confirmedBookings.filter(b => b.sport === sportName).length;
  }

  const achievements: Achievement[] = achievementsList.map(ach => {
    let progress = 0;
    let isUnlocked = false;

    if (ach.id.includes('bookings')) {
        progress = totalBookings;
    } else if (ach.id.includes('cricket')) {
        progress = getSportBookingCount('Cricket');
    } else if (ach.id.includes('football')) {
        progress = getSportBookingCount('Football');
    }
    
    if (ach.unlocksAt) {
      isUnlocked = progress >= ach.unlocksAt;
    }

    console.log('Achievement progress:', { id: ach.id, progress, unlocksAt: ach.unlocksAt, isUnlocked });
    return { ...ach, isUnlocked, progress };
  });

  console.log('Final achievements result:', achievements);
  return achievements;
};