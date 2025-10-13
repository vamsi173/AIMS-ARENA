
import { ActivityLogEntry, Department } from '../types';

const ACTIVITY_LOG_KEY = 'aims_activity_log';
const FAKE_LATENCY = 100; // ms

// --- Simulation of network latency ---
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// --- Generic LocalStorage Helpers (synchronous) ---
const getFromStorage = <T>(key: string, defaultValue: T): T => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error reading from localStorage key "${key}":`, error);
        return defaultValue;
    }
};

const saveToStorage = <T>(key: string, value: T): void => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error saving to localStorage key "${key}":`, error);
    }
};


// --- Asynchronous Service Functions ---
export const getLogs = async (): Promise<ActivityLogEntry[]> => {
    await delay(FAKE_LATENCY);
    return getFromStorage<ActivityLogEntry[]>(ACTIVITY_LOG_KEY, []);
};

export const logActivity = async (userName: string, userDepartment: Department, action: string, details?: string): Promise<void> => {
    await delay(FAKE_LATENCY);
    const logs = getFromStorage<ActivityLogEntry[]>(ACTIVITY_LOG_KEY, []);
    const newLog: ActivityLogEntry = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        userName,
        userDepartment,
        action,
        details,
    };
    // Add to the beginning of the array to show newest first
    logs.unshift(newLog);
    // Optional: cap the log size to prevent localStorage from getting too big
    if (logs.length > 500) {
        logs.pop();
    }
    saveToStorage(ACTIVITY_LOG_KEY, logs);
};

export const clearLogs = async (): Promise<void> => {
    await delay(FAKE_LATENCY);
    localStorage.removeItem(ACTIVITY_LOG_KEY);
};
