import React, { useState, useEffect } from 'react';
import * as activityLogService from '../services/activityLogService';
import * as db from '../services/dbService';
import { ActivityLogEntry, User } from '../types';
import { TrashIcon, PlusCircleIcon } from './IconComponents';
import { LogoutIcon, ArrowLeftStartOnRectangleIcon, UserGroupIcon, UserCircleIcon } from './IconComponents';
import ConfirmationModal from './ConfirmationModal';

const ActivityLog: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  useEffect(() => {
    const fetchLogs = async () => {
      const data = await activityLogService.getLogs();
      setLogs(data);
    };
    fetchLogs();
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      const userData = await db.getAllUsers();
      setUsers(userData);
    };
    fetchUsers();
  }, []);

  const handleClearLogs = async () => {
    await activityLogService.clearLogs();
    setLogs([]);
    setIsConfirmModalOpen(false);
  };
  
  const getActionIcon = (action: string) => {
    if (action.includes('Logged In')) return <ArrowLeftStartOnRectangleIcon className="w-5 h-5 text-green-400" />;
    if (action.includes('Logged Out')) return <LogoutIcon className="w-5 h-5 text-red-400" />;
    if (action.includes('Booked')) return <PlusCircleIcon className="w-5 h-5 text-cyan-400" />;
    if (action.includes('Cancelled')) return <TrashIcon className="w-5 h-5 text-yellow-400" />;
    return <UserGroupIcon className="w-5 h-5 text-blue-300" />;
  };

  return (
    <>
      <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">User Activity Log</h2>
          <button
            onClick={() => setIsConfirmModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600/80 hover:bg-red-700/80 text-white font-bold rounded-md transition-colors"
          >
            <TrashIcon className="w-5 h-5" />
            <span className="hidden sm:inline">Clear Log</span>
          </button>
        </div>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
          {logs.length === 0 ? (
            <p className="text-blue-300 text-center py-8">No user activity has been logged yet.</p>
          ) : (
            logs.map(log => {
              // Find user to get profile picture
              const user = users.find(u => u.name === log.userName);
              
              return (
                <div key={log.id} className="bg-slate-800/50 p-4 rounded-lg flex items-start space-x-4">
                  <div className="flex-shrink-0 pt-1">
                    {getActionIcon(log.action)}
                  </div>
                  <div className="flex-grow">
                    <div className="flex flex-wrap items-center justify-between">
                      <div className="flex items-center">
                        {user?.profilePic ? (
                          <img 
                            src={user.profilePic} 
                            alt={log.userName} 
                            className="w-8 h-8 rounded-full object-cover border-2 border-cyan-400 mr-2"
                          />
                        ) : (
                          <UserCircleIcon className="w-8 h-8 text-cyan-400 mr-2" />
                        )}
                        <p className="font-bold text-white">{log.userName} <span className="font-normal text-blue-300">({log.userDepartment})</span></p>
                      </div>
                      <p className="text-xs text-blue-400">{new Date(log.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
                    </div>
                    <p className="text-blue-200 mt-1">{log.action}</p>
                    {log.details && <p className="text-xs text-blue-300 mt-1 bg-slate-700/50 inline-block px-2 py-1 rounded">{log.details}</p>}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleClearLogs}
        title="Confirm Deletion"
        message="Are you sure you want to permanently delete all activity logs? This action cannot be undone."
        confirmButtonText="Delete All"
      />
    </>
  );
};

export default ActivityLog;