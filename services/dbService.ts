import { User, Sport, Booking, SportEvent, Department, BadgeType, Feedback, Reactions, ReactionType } from '../types';
import { DEFAULT_SPORTS, DEFAULT_EVENTS } from '../constants';
import * as api from './apiService';

// --- Session Management ---
export const getSessionUser = async (): Promise<User | null> => {
    // For session management, we'll still use localStorage for now
    // but you might want to implement a proper session API
    console.log('dbService: Checking localStorage for session user');
    const keys = Object.keys(localStorage || {});
    console.log('dbService: localStorage keys:', keys);
    
    const sessionUser = localStorage.getItem('aims_session');
    console.log('dbService: Session user from localStorage:', sessionUser);
    const parsedUser = sessionUser ? JSON.parse(sessionUser) : null;
    console.log('dbService: Parsed user:', parsedUser);
    return parsedUser;
};

export const saveSessionUser = async (user: User): Promise<void> => {
    console.log('dbService: Saving user to session:', user);
    localStorage.setItem('aims_session', JSON.stringify(user));
    console.log('dbService: User saved to session');
};

export const clearSessionUser = async (): Promise<void> => {
    localStorage.removeItem('aims_session');
};

// --- Users ---
export const addUser = async (user: User & { password: string }): Promise<{ success: boolean, message: string }> => {
    try {
        await api.registerUser(user);
        return { success: true, message: 'Account created successfully! You can now log in.' };
    } catch (error: any) {
        console.error('Error registering user:', error);
        if (error.message && error.message.includes('exists')) {
            return { success: false, message: 'A user with this name already exists.' };
        }
        return { success: false, message: 'Failed to create account. Please try again.' };
    }
};

export const getAllUsers = async (): Promise<User[]> => {
    try {
        return await api.getAllUsers();
    } catch (error) {
        console.error('Error fetching users:', error);
        return [];
    }
};

export const findUser = async (name: string, password: string): Promise<User | null> => {
    try {
        const user = await api.loginUser(name, password);
        return user;
    } catch (error) {
        console.error('Error logging in:', error);
        return null;
    }
};

export const updateUser = async (updatedUser: User): Promise<void> => {
    try {
        console.log('dbService: Updating user:', updatedUser);
        const response = await api.updateUser(updatedUser);
        console.log('dbService: User updated via API, response:', response);
        
        // Always update the current session user to reflect changes immediately
        console.log('dbService: Updating session user');
        await saveSessionUser(updatedUser);
        console.log('dbService: Session user updated');
    } catch (error) {
        console.error('Error updating user:', error);
        throw error;
    }
};

// --- Sports ---
export const getSports = async (): Promise<Sport[]> => {
    try {
        return await api.getSports();
    } catch (error) {
        console.error('Error fetching sports:', error);
        return DEFAULT_SPORTS;
    }
};

export const saveSports = async (sports: Sport[]): Promise<void> => {
    try {
        await api.saveSports(sports);
    } catch (error) {
        console.error('Error saving sports:', error);
        throw error;
    }
};

// --- Events ---
export const getEvents = async (): Promise<SportEvent[]> => {
    try {
        return await api.getEvents();
    } catch (error) {
        console.error('Error fetching events:', error);
        return DEFAULT_EVENTS;
    }
};

export const saveEvents = async (events: SportEvent[]): Promise<void> => {
    try {
        await api.saveEvents(events);
    } catch (error) {
        console.error('Error saving events:', error);
        throw error;
    }
};

// --- Bookings ---
export const getBookings = async (): Promise<Booking[]> => {
    try {
        const bookings = await api.getBookings();
        console.log('dbService: Bookings retrieved from API:', bookings);
        return bookings;
    } catch (error) {
        console.error('Error fetching bookings:', error);
        return [];
    }
};

export const saveBookings = async (bookings: Booking[]): Promise<void> => {
    try {
        console.log('dbService: Saving bookings:', bookings);
        // Don't wait for the API call to complete - return immediately
        // This makes the booking feel faster to the user
        api.saveBookings(bookings).catch(error => {
            console.error('Error saving bookings:', error);
            // In a real app, you might want to implement retry logic here
        });
    } catch (error) {
        console.error('Error saving bookings:', error);
        throw error;
    }
};

// --- Feedback ---
export const getFeedback = async (): Promise<Feedback[]> => {
    try {
        return await api.getFeedback();
    } catch (error) {
        console.error('Error fetching feedback:', error);
        // Return default feedback if API fails
        return [
            {
              id: 'fb1',
              text: 'The new recommendation feature is amazing! It suggested my favorite sport right away. Great job!',
              name: 'Priya S.',
              rating: 5,
              timestamp: new Date('2024-07-20T10:00:00Z').toISOString(),
              reactions: { '❤️': 12, '👍': 25, '🤩': 8 },
              department: Department.MCA,
            },
            {
              id: 'fb2',
              text: 'Could we get an option to book for a half-hour slot? Sometimes an hour is too long for a quick game of table tennis.',
              name: 'Rohan V.',
              rating: 4,
              timestamp: new Date('2024-07-19T14:30:00Z').toISOString(),
              reactions: { '💡': 18, '👍': 10 },
              department: Department.BCA,
            },
             {
              id: 'fb3',
              text: 'The UI is so smooth and looks fantastic. Booking is super fast now.',
              name: 'Anonymous',
              rating: 5,
              timestamp: new Date('2024-07-18T09:00:00Z').toISOString(),
              reactions: { '🔥': 5, '🤩': 15 },
              department: Department.MBA,
            },
            {
              id: 'fb4',
              text: 'Love the app! It would be great if you could add carrom as a sport option. Many of us play it in the common room.',
              name: 'Aisha K.',
              rating: 4,
              timestamp: new Date('2024-07-17T11:00:00Z').toISOString(),
              reactions: { '💡': 22, '👍': 15 },
              department: Department.BBA,
            },
            {
              id: 'fb5',
              text: "The points and badges system is so motivating! Just got my Silver badge and it feels awesome. Keeps me coming back to play more often. 🏆",
              name: 'Vikram Singh',
              rating: 5,
              timestamp: new Date('2024-07-16T18:45:00Z').toISOString(),
              reactions: { '🔥': 10, '🤩': 19, '❤️': 5 },
              department: Department.MCom,
            },
            {
              id: 'fb6',
              text: "The chatbot is helpful but sometimes it gets stuck in a loop if I don't reply immediately. Had to close and reopen it.",
              name: 'Anonymous',
              rating: 3,
              timestamp: new Date('2024-07-15T20:15:00Z').toISOString(),
              reactions: { '👍': 7 },
              department: Department.MCA,
            },
            {
              id: 'fb7',
              text: "Just wanted to say this is the best college app we have. Easy to use, looks great, and actually works. Thank you to the MCA students who built this!",
              name: 'Sneha R.',
              rating: 5,
              timestamp: new Date('2024-07-14T08:00:00Z').toISOString(),
              reactions: { '❤️': 30, '👍': 22 },
              department: Department.MBA,
            }
        ];
    }
};

export const addFeedback = async (newFeedbackData: Omit<Feedback, 'id' | 'timestamp' | 'reactions'>): Promise<Feedback> => {
    try {
        return await api.addFeedback(newFeedbackData);
    } catch (error) {
        console.error('Error adding feedback:', error);
        throw error;
    }
};

export const updateFeedback = async (updatedFeedback: Feedback): Promise<void> => {
    try {
        await api.updateFeedback(updatedFeedback);
    } catch (error) {
        console.error('Error updating feedback:', error);
        throw error;
    }
};