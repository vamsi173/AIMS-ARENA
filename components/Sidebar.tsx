import React from 'react';
import { User } from '../types';
import { HomeIcon, CalendarIcon, ChartBarIcon, UsersIcon, TrophyIcon, ClipboardDocumentListIcon, ChevronLeftIcon, ChevronRightIcon, UserCircleIcon, LogoutIcon, SunIcon, MoonIcon, BuildingOfficeIcon, ChatBubbleIcon } from './IconComponents';

type ViewType = 'booking' | 'dashboard' | 'events' | 'admin' | 'my-bookings' | 'achievements' | 'college-achievements' | 'profile' | 'feedback';

interface SidebarProps {
    user: User;
    onNavigate: (view: ViewType) => void;
    currentView: ViewType;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onNavigate, currentView, isOpen, setIsOpen, onLogout }) => {

  const NavItem: React.FC<{
      view: ViewType,
      label: string,
      icon: React.ReactNode,
    }> = ({ view, label, icon }) => {
    const isActive = currentView === view;
    
    return (
        <button
            onClick={() => onNavigate(view)}
            className={`flex items-center w-full px-4 py-3 rounded-lg transition-all duration-200 group relative ${
                isActive
                    ? 'bg-cyan-500/90 text-white shadow-lg shadow-cyan-500/30'
                    : 'text-blue-200 hover:bg-white/10 hover:text-white'
            } ${!isOpen ? 'justify-center' : ''}`}
            aria-label={label}
            title={isOpen ? '' : label} // Show tooltip only when collapsed
        >
            <div className="flex-shrink-0 w-6 h-6">{icon}</div>
            <span className={`ml-4 transition-opacity duration-200 whitespace-nowrap ${!isOpen ? 'opacity-0 hidden' : 'opacity-100'}`}>
                {label}
            </span>
        </button>
    );
  };
    
  // TODO: Implement theme switching logic
  const handleThemeToggle = () => {
      console.log("Theme toggle clicked");
  }

  return (
    <aside className={`relative bg-slate-900/80 text-white flex flex-col transition-all duration-300 ease-in-out border-r border-white/10 shadow-2xl ${isOpen ? 'w-64' : 'w-20'}`}>
        {/* Logo and Toggle */}
        <div className={`flex items-center border-b border-white/10 h-20 shrink-0 ${isOpen ? 'justify-between px-4' : 'justify-center'}`}>
            <div className={`flex items-center space-x-2 transition-opacity duration-200 ${!isOpen ? 'opacity-0 hidden' : 'opacity-100'}`}>
                <img 
                    src="https://tse4.mm.bing.net/th/id/OIP.lIYguCzvcJrhsA5UiqqmwAHaCm?pid=Api&P=0&h=180" 
                    alt="AIMS Logo"
                    className="h-10 w-auto"
                />
            </div>
             <button 
                onClick={() => setIsOpen(!isOpen)} 
                className="p-2 rounded-full hover:bg-white/10 transition-colors"
                aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
                {isOpen ? <ChevronLeftIcon className="w-6 h-6"/> : <ChevronRightIcon className="w-6 h-6"/>}
            </button>
        </div>
        
        <div className="flex-grow flex flex-col overflow-y-auto">
            {/* Main Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-2">
                <NavItem view="booking" label="Booking" icon={<HomeIcon />} />
                <NavItem view="my-bookings" label="My Bookings" icon={<ClipboardDocumentListIcon />} />
                <NavItem view="achievements" label="My Achievements" icon={<TrophyIcon />} />
                <NavItem view="college-achievements" label="College Milestones" icon={<BuildingOfficeIcon />} />
                <NavItem view="events" label="Events" icon={<CalendarIcon />} />
                <NavItem view="dashboard" label="Dashboard" icon={<ChartBarIcon />} />
                <NavItem view="feedback" label="Feedback" icon={<ChatBubbleIcon />} />
                {user.role === 'admin' && (
                    <NavItem view="admin" label="Admin" icon={<UsersIcon />} />
                )}
            </nav>
            
            {/* Profile Navigation */}
            <div className="px-3 py-2 border-t border-white/10">
                <NavItem view="profile" label="My Profile" icon={<UserCircleIcon />} />
            </div>

            {/* User Info Section */}
            {user.role !== 'admin' && (
                <div className="px-3 py-4 border-t border-white/10">
                    <div 
                        className={`flex items-center p-2`}
                    >
                        {user.profilePic ? (
                            <img 
                                src={user.profilePic} 
                                alt={user.name} 
                                className="w-10 h-10 rounded-full object-cover border-2 border-cyan-400"
                            />
                        ) : (
                            <UserCircleIcon className="w-10 h-10 text-cyan-400" />
                        )}
                        <div className={`ml-3 transition-opacity duration-200 ${!isOpen ? 'opacity-0 hidden' : 'opacity-100'}`}>
                            <p className="font-semibold text-white text-sm whitespace-nowrap">{user.name}</p>
                            <p className="text-xs text-blue-300">{user.points || 0} Points</p>
                        </div>
                    </div>
                </div>
            )}

             {/* Bottom Controls */}
            <div className="px-3 py-2 border-t border-white/10">
                <div className={`flex items-center ${isOpen ? 'justify-between' : 'justify-center'}`}>
                    <button 
                        onClick={onLogout}
                        className={`flex items-center w-full px-4 py-3 rounded-lg transition-all duration-200 group text-blue-200 hover:bg-red-500/20 hover:text-red-300 ${!isOpen ? 'justify-center' : ''}`}
                        title="Logout"
                    >
                        <LogoutIcon className="w-6 h-6"/>
                        <span className={`ml-4 transition-opacity duration-200 ${!isOpen ? 'opacity-0 hidden' : 'opacity-100'}`}>
                            Logout
                        </span>
                    </button>
                    <div className={`border-l border-white/10 h-8 mx-2 ${!isOpen ? 'hidden' : ''}`}></div>
                    <button onClick={handleThemeToggle} className={`p-3 rounded-lg hover:bg-white/10 text-blue-200 transition-colors ${!isOpen ? 'hidden' : ''}`} title="Toggle Theme">
                        <SunIcon className="w-5 h-5" />
                        {/* <MoonIcon className="w-5 h-5 hidden" /> */}
                    </button>
                </div>
            </div>
        </div>
    </aside>
  );
};

export default Sidebar;