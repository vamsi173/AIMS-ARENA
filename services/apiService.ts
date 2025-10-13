import { User, Sport, Booking, SportEvent, Feedback, BadgeType } from '../types';

const API_BASE_URL = '/api'; // Use proxy path

// Helper function to make API requests
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`API request failed for ${url}:`, error);
    throw error;
  }
};

// Auth API
export const loginUser = async (name: string, password: string): Promise<User> => {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ name, password }),
  });
  return response;
};

export const registerUser = async (userData: { name: string; department: string; role: string; password: string; email?: string; phone?: string }) => {
  return await apiRequest('/users', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

// Users API
export const getAllUsers = async (): Promise<User[]> => {
  return await apiRequest('/users');
};

export const updateUser = async (userData: User): Promise<User> => {
  // Implement the actual user update endpoint
  console.log('apiService: Sending user update request:', userData);
  const updatedUser = await apiRequest(`/users/${encodeURIComponent(userData.name)}`, {
    method: 'PUT',
    body: JSON.stringify(userData),
  });
  console.log('apiService: Received updated user data:', updatedUser);
  return updatedUser;
};

// Sports API
export const getSports = async (): Promise<Sport[]> => {
  return await apiRequest('/sports');
};

export const saveSports = async (sports: Sport[]): Promise<void> => {
  await apiRequest('/sports', {
    method: 'PUT',
    body: JSON.stringify(sports),
  });
};

// Events API
export const getEvents = async (): Promise<SportEvent[]> => {
  return await apiRequest('/events');
};

export const saveEvents = async (events: SportEvent[]): Promise<void> => {
  await apiRequest('/events', {
    method: 'PUT',
    body: JSON.stringify(events),
  });
};

// Bookings API
export const getBookings = async (): Promise<Booking[]> => {
  const bookings = await apiRequest('/bookings');
  console.log('Bookings from API request:', bookings);
  return bookings;
};

export const saveBookings = async (bookings: Booking[]): Promise<void> => {
  console.log('apiService: Sending bookings to API:', bookings);
  // Don't await the API request - return immediately for faster UI response
  // Handle errors in the background
  apiRequest('/bookings', {
    method: 'PUT',
    body: JSON.stringify(bookings),
  }).catch(error => {
    console.error('Error saving bookings to API:', error);
    // In a production app, you might want to implement retry logic or offline storage
  });
};

// Feedback API
export const getFeedback = async (): Promise<Feedback[]> => {
  return await apiRequest('/feedback');
};

export const addFeedback = async (feedbackData: Omit<Feedback, 'id' | 'timestamp' | 'reactions'>): Promise<Feedback> => {
  const response = await apiRequest('/feedback', {
    method: 'POST',
    body: JSON.stringify(feedbackData),
  });
  return response;
};

export const saveFeedback = async (feedback: Feedback[]): Promise<void> => {
  await apiRequest('/feedback', {
    method: 'PUT',
    body: JSON.stringify(feedback),
  });
};

export const updateFeedback = async (updatedFeedback: Feedback): Promise<void> => {
  const allFeedback = await getFeedback();
  const index = allFeedback.findIndex(f => f.id === updatedFeedback.id);
  if (index !== -1) {
    allFeedback[index] = updatedFeedback;
    await saveFeedback(allFeedback);
  }
};