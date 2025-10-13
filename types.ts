export enum Department {
  MCA = 'MCA',
  MBA = 'MBA',
  BBA = 'BBA',
  BCA = 'BCA',
  BCom = 'B.Com',
  MCom = 'M.Com'
}

export type TimeSlot = string;

export interface Sport {
  id: string;
  name: string;
  imageUrl: string;
  videoUrl?: string;
  venue: string;
}

export interface Booking {
  id: string;
  date: string; // YYYY-MM-DD format
  timeSlot: TimeSlot;
  department: Department;
  bookedBy: string;
  sport: string; // The name of the sport
  status: 'Confirmed' | 'Cancelled';
}

export type NotificationType = 'success' | 'error' | 'info';

export interface Notification {
  id: number;
  message: string;
  type: NotificationType;
}

export enum BadgeType {
  Bronze = 'Bronze',
  Silver = 'Silver',
  Gold = 'Gold',
}

export interface User {
  name:string;
  department: Department;
  role: 'user' | 'admin';
  email?: string;
  phone?: string;
  points: number;
  badges: BadgeType[];
  profilePic?: string; // Add profile picture property
}

export interface SportEvent {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g., "02:00 PM"
  description: string;
  sport: string; // The name of the sport
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot' | 'system';
  metadata?: any;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string; // ISO string
  userName: string;
  userDepartment: Department;
  action: string;
  details?: string;
}

export interface CollegeAchievement {
  id: string;
  year: number;
  title: string;
  description: string;
  category: 'Sports' | 'Academics' | 'Cultural' | 'Research' | 'Social';
  level: 'International' | 'National' | 'University' | 'College';
}

export type ReactionType = '❤️' | '👍' | '🔥' | '💡' | '🤩';

export type Reactions = {
  [key in ReactionType]?: number;
};

export interface Feedback {
  id: string;
  text: string;
  name?: string; // Optional name
  rating: number; // 1 to 5
  timestamp: string; // ISO string
  reactions: Reactions;
  department: Department;
}