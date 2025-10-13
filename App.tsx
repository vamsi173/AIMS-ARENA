import React, { useState, useCallback, useEffect } from 'react';
import { User } from './types';
import AuthPage from './components/AuthPage';
import BookingPortal from './components/BookingPortal';
import { LoadingSpinnerIcon } from './components/IconComponents';
import { logActivity } from './services/activityLogService';
import * as db from './services/dbService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const user = await db.getSessionUser();
      console.log('App: Retrieved user from session:', user);
      setCurrentUser(user);
      setIsInitializing(false);
    };
    checkSession();
  }, []);

  useEffect(() => {
    document.body.classList.add('dynamic-background');
    return () => {
      document.body.classList.remove('dynamic-background');
    };
  }, []);
  
  const handleLogin = useCallback(async (user: User) => {
    console.log('App: Logging in user:', user);
    await db.saveSessionUser(user);
    localStorage.setItem('aims_last_username', user.name);
    setCurrentUser(user);
    await logActivity(user.name, user.department, 'User Logged In');
  }, []);

  const handleLogout = useCallback(async () => {
    if (currentUser) {
        await logActivity(currentUser.name, currentUser.department, 'User Logged Out');
    }
    await db.clearSessionUser();
    setCurrentUser(null);
  }, [currentUser]);

  useEffect(() => {
    console.log('App: Current user state changed:', currentUser);
  }, [currentUser]);

  console.log('App: Current user state:', currentUser);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinnerIcon className="w-20 h-20 text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {!currentUser ? (
        <AuthPage onAuth={handleLogin} />
      ) : (
        <BookingPortal 
          user={currentUser} 
          onLogout={handleLogout}
          setCurrentUser={setCurrentUser}
        />
      )}
    </div>
  );
};

export default App;