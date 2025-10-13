
import React, { useState, useRef, useEffect } from 'react';
import { Department, User } from '../types';
import { DEPARTMENTS } from '../constants';
import { UserCircleIcon, LoadingSpinnerIcon, ChevronLeftIcon } from './IconComponents';
import * as db from '../services/dbService';

interface AuthPageProps {
  onAuth: (user: User) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onAuth }) => {
  const [authMode, setAuthMode] = useState<'select' | 'user' | 'admin'>('select');
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState(() => localStorage.getItem('aims_last_username') || '');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState(''); // New state for email
  const [phone, setPhone] = useState(''); // New state for phone
  const [department, setDepartment] = useState<Department>(DEPARTMENTS[0]);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Reset form state when changing modes
    setError(null);
    setSuccessMessage(null);
    setPassword('');
    // Prefill username for user login, clear for admin
    setName(authMode === 'user' ? (localStorage.getItem('aims_last_username') || '') : '');
  }, [authMode]);

  useEffect(() => {
    if (authMode === 'user' && name && isLogin) {
      passwordInputRef.current?.focus();
    } else if (authMode === 'admin') {
      nameInputRef.current?.focus();
    }
  }, [authMode, isLogin, name]);

  const handleUserLoginAttempt = async () => {
    const foundUser = await db.findUser(name, password);
    if (foundUser && foundUser.role === 'user') {
      onAuth(foundUser);
    } else {
      setError("Invalid name or password.");
    }
  };
  
  const handleSignUpAttempt = async () => {
    if (name.length < 3) {
      setError("Name must be at least 3 characters.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!phone || phone.length < 10 || !/^\d+$/.test(phone)) {
      setError("Please enter a valid phone number (at least 10 digits).");
      return;
    }
    
    // FIX: Add missing properties 'points' and 'badges' to conform to the User type.
    const newUser: User & { password: string } = { 
      name, 
      department, 
      password, 
      role: 'user', 
      points: 0, 
      badges: [],
      email: email.trim(),
      phone: phone.trim(),
      profilePic: undefined // Initialize profilePic as undefined
    };
    const result = await db.addUser(newUser);
    
    if (result.success) {
      setIsLogin(true);
      setSuccessMessage(result.message);
      setName(name);
      setPassword('');
      setEmail('');
      setPhone('');
    } else {
      setError(result.message);
    }
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsLoading(true);

    if (isLogin) {
      await handleUserLoginAttempt();
    } else {
      await handleSignUpAttempt();
    }
    setIsLoading(false);
  };
  
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    
    const foundUser = await db.findUser(name, password);
    if (foundUser && foundUser.role === 'admin') {
        onAuth(foundUser);
    } else {
        setError("Invalid Admin credentials.");
    }
    setIsLoading(false);
  };

  const SelectionScreen = () => (
    <div className="w-full max-w-sm bg-slate-900/70 p-8 rounded-2xl shadow-lg border border-white/10 text-center animate-fade-in-scale">
        <UserCircleIcon className="w-16 h-16 mx-auto text-cyan-400"/>
        <h2 className="text-2xl font-bold mt-4">Choose Your Role</h2>
        <p className="text-blue-300 text-sm mt-1 mb-8">Select how you want to access the portal.</p>
        <div className="space-y-4">
            <button
                onClick={() => setAuthMode('user')}
                className="w-full bg-cyan-600 text-white font-bold py-3 px-4 rounded-md hover:bg-cyan-700 transition-transform transform hover:scale-105"
            >
                User Login / Sign Up
            </button>
            <button
                onClick={() => setAuthMode('admin')}
                className="w-full bg-blue-700 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-600 transition-transform transform hover:scale-105"
            >
                Admin Login
            </button>
        </div>
    </div>
  );

  return (
    <div className="min-h-screen text-white font-sans flex flex-col items-center justify-center p-4">
       <div className="text-center mb-8 flex flex-col items-center">
            <img 
              src="https://tse4.mm.bing.net/th/id/OIP.lIYguCzvcJrhsA5UiqqmwAHaCm?pid=Api&P=0&h=180" 
              alt="AIMS INSTITUTES Logo"
              className="h-16 w-auto mb-4"
            />
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">AIMS Arena</h1>
            <p className="text-lg text-blue-300 mt-1">AIMS INSTITUTES</p>
       </div>
       
       {authMode === 'select' && <SelectionScreen />}

       {authMode !== 'select' && (
            <div className="w-full max-w-md bg-slate-900/70 p-8 rounded-2xl shadow-lg border border-white/10 animate-fade-in-scale">
                <button onClick={() => setAuthMode('select')} className="flex items-center space-x-2 text-sm text-cyan-400 hover:text-cyan-300 mb-6">
                    <ChevronLeftIcon className="w-4 h-4" />
                    <span>Back to selection</span>
                </button>

                {authMode === 'admin' && (
                    <>
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold">Admin Login</h2>
                            <p className="text-blue-300 text-sm mt-1">Enter your administrative credentials</p>
                        </div>
                        {error && <div className="bg-red-500/20 border border-red-500 text-red-300 text-sm p-3 rounded-md mb-4 text-center">{error}</div>}
                        <form onSubmit={handleAdminSubmit} className="space-y-6">
                            <div>
                                <label htmlFor="admin-name" className="block text-sm font-medium text-blue-200 mb-1">Username</label>
                                <input ref={nameInputRef} type="text" id="admin-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3" required />
                            </div>
                            <div>
                                <label htmlFor="admin-password" className="block text-sm font-medium text-blue-200 mb-1">Password</label>
                                <input type="password" id="admin-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3" required />
                            </div>
                            <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center bg-cyan-600 text-white font-bold py-3 rounded-md hover:bg-cyan-700 disabled:bg-blue-800">
                                {isLoading ? <LoadingSpinnerIcon className="w-5 h-5" /> : 'Log In'}
                            </button>
                        </form>
                    </>
                )}

                {authMode === 'user' && (
                    <>
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold">{isLogin ? "Welcome Back!" : "Create Your Account"}</h2>
                            <p className="text-blue-300 text-sm mt-1">{isLogin ? "Log in to book your slot" : "Sign up to get started"}</p>
                        </div>
                        {error && <div className="bg-red-500/20 border border-red-500 text-red-300 text-sm p-3 rounded-md mb-4 text-center">{error}</div>}
                        {successMessage && !error && <div className="bg-green-500/20 border border-green-500 text-green-300 text-sm p-3 rounded-md mb-4 text-center">{successMessage}</div>}
                        <form onSubmit={handleUserSubmit} className="space-y-6">
                            {!isLogin && (
                                <div>
                                    <label htmlFor="department" className="block text-sm font-medium text-blue-200 mb-1">Department</label>
                                    <select id="department" value={department} onChange={(e) => setDepartment(e.target.value as Department)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3" required>
                                        {DEPARTMENTS.map(dep => <option key={dep} value={dep}>{dep}</option>)}
                                    </select>
                                </div>
                            )}
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-blue-200 mb-1">Full Name</label>
                                <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3" placeholder="e.g., Anjali P." required />
                            </div>
                            {!isLogin && (
                                <>
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-blue-200 mb-1">Email Address</label>
                                        <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3" placeholder="e.g., anjali@example.com" required />
                                    </div>
                                    <div>
                                        <label htmlFor="phone" className="block text-sm font-medium text-blue-200 mb-1">Mobile Number</label>
                                        <input type="tel" id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3" placeholder="e.g., 9876543210" required />
                                    </div>
                                </>
                            )}
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-blue-200 mb-1">Password</label>
                                <input ref={passwordInputRef} type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3" placeholder="••••••••" required />
                                {!isLogin && <p className="text-xs text-blue-400 mt-2">Password must be at least 6 characters long.</p>}
                            </div>
                            <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center bg-cyan-600 text-white font-bold py-3 rounded-md hover:bg-cyan-700 disabled:bg-blue-800">
                                {isLoading ? <LoadingSpinnerIcon className="w-5 h-5" /> : (isLogin ? 'Log In' : 'Sign Up')}
                            </button>
                        </form>
                        <div className="mt-6 text-center">
                            <button onClick={() => { setIsLogin(!isLogin); setError(null); setSuccessMessage(null); }} className="text-sm text-cyan-400 hover:text-cyan-300 hover:underline">
                                {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Log In"}
                            </button>
                        </div>
                    </>
                )}
            </div>
        )}
       <style>{`
        @keyframes fade-in-scale {
            from { opacity: 0; transform: scale(0.98); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale {
            animation: fade-in-scale 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default AuthPage;
