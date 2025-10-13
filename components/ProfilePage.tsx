import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { LogoutIcon, UserCircleIcon, BuildingOfficeIcon, MailIcon, PhoneIcon, CameraIcon, TrashIcon } from './IconComponents';
import * as db from '../services/dbService';

interface ProfilePageProps {
  user: User;
  onLogout: () => void;
  onUpdateUser?: (user: User) => void; // Optional callback to notify parent of user updates
}

// Function to compress image and convert to base64
const compressImageToBase64 = (file: File, quality: number = 0.7): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const img = new Image();
      img.src = reader.result as string;
      
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }

          // Calculate new dimensions (max 500px on longest side)
          let { width, height } = img;
          const maxWidth = 500;
          const maxHeight = 500;
          
          if (width > height) {
            if (width > maxWidth) {
              height = (height * maxWidth) / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = (width * maxHeight) / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to base64 with compression
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        } catch (error) {
          console.error('Error during image compression:', error);
          reject(new Error('Failed to compress image'));
        }
      };
      
      img.onerror = (error) => {
        console.error('Image loading error:', error);
        reject(new Error('Could not load image - file may be corrupted or unsupported'));
      };
    };
    
    reader.onerror = (error) => {
      console.error('File reading error:', error);
      reject(new Error('Could not read file - file may be corrupted'));
    };
  });
};

const ProfilePage: React.FC<ProfilePageProps> = ({ user, onLogout, onUpdateUser }) => {
  const [profilePic, setProfilePic] = useState<string | undefined>(user.profilePic);
  const [isUploading, setIsUploading] = useState(false);

  // Update local state when user prop changes
  useEffect(() => {
    console.log('ProfilePage: User prop changed, updating local state', user);
    setProfilePic(user.profilePic);
  }, [user.profilePic, user]);

  const handleProfilePicChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check if file is an image
    if (!file.type.match('image.*')) {
      alert('Please select an image file (JPEG, PNG, GIF, etc.)');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Please select an image smaller than 5MB');
      return;
    }

    setIsUploading(true);
    
    try {
      console.log('ProfilePage: Processing image file:', file.name, file.type, file.size);
      
      // Try to compress image first
      let base64Image: string;
      try {
        console.log('ProfilePage: Compressing image');
        base64Image = await compressImageToBase64(file, 0.7);
        console.log('ProfilePage: Image compressed, size:', base64Image.length);
      } catch (compressionError) {
        console.warn('ProfilePage: Image compression failed, falling back to direct conversion', compressionError);
        // If compression fails, try direct conversion
        base64Image = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(file);
        });
        console.log('ProfilePage: Direct conversion completed, size:', base64Image.length);
      }
      
      // Create updated user object with new profile picture
      const updatedUser: User = {
        ...user,
        profilePic: base64Image
      };
      
      // Save to database
      console.log('ProfilePage: Updating user with new profile picture');
      const response = await db.updateUser(updatedUser);
      console.log('ProfilePage: User updated successfully, response:', response);
      
      // Update local state
      setProfilePic(base64Image);
      console.log('ProfilePage: Local state updated');
      
      // Notify parent component of user update if callback provided
      if (onUpdateUser) {
        console.log('ProfilePage: Notifying parent of user update');
        onUpdateUser(updatedUser);
      }
      
      // Show success message
      alert('Profile picture updated successfully!');
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      alert('Failed to upload profile picture: ' + (error as Error).message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveProfilePic = async () => {
    if (!profilePic) return;
    
    if (!window.confirm('Are you sure you want to remove your profile picture?')) {
      return;
    }
    
    setIsUploading(true);
    
    try {
      // Create updated user object without profile picture
      const updatedUser: User = {
        ...user,
        profilePic: undefined
      };
      
      // Save to database
      console.log('ProfilePage: Removing profile picture');
      const response = await db.updateUser(updatedUser);
      console.log('ProfilePage: Profile picture removed successfully, response:', response);
      
      // Update local state
      setProfilePic(undefined);
      console.log('ProfilePage: Local state updated after removal');
      
      // Notify parent component of user update if callback provided
      if (onUpdateUser) {
        console.log('ProfilePage: Notifying parent of user update after removal');
        onUpdateUser(updatedUser);
      }
      
      // Show success message
      alert('Profile picture removed successfully!');
    } catch (error) {
      console.error('Error removing profile picture:', error);
      alert('Failed to remove profile picture: ' + (error as Error).message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="animate-fade-in-scale max-w-2xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
          My Profile
        </h1>
        <p className="text-lg text-blue-300 mt-2">View and manage your account details.</p>
      </div>

      <div className="bg-slate-900/70 p-6 sm:p-8 rounded-2xl shadow-2xl border border-white/10">
        <div className="flex flex-col sm:flex-row items-center sm:items-start sm:space-x-8">
          <div className="relative flex-shrink-0 group">
            {profilePic ? (
              <div className="relative">
                <img 
                  src={profilePic} 
                  alt="Profile" 
                  className="w-24 h-24 rounded-full object-cover border-2 border-cyan-400"
                />
                <button
                  onClick={handleRemoveProfilePic}
                  className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 hover:bg-red-600 transition-colors shadow-lg"
                  aria-label="Remove profile picture"
                  disabled={isUploading}
                >
                  <TrashIcon className="w-4 h-4 text-white" />
                </button>
              </div>
            ) : (
              <UserCircleIcon className="w-24 h-24 text-cyan-300"/>
            )}
            
            <label className="absolute bottom-0 right-0 bg-cyan-500 rounded-full p-1.5 cursor-pointer group-hover:bg-cyan-400 transition-colors shadow-lg">
              <CameraIcon className="w-4 h-4 text-white" />
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleProfilePicChange}
                disabled={isUploading}
              />
            </label>
            
            {isUploading && (
              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
          
          <div className="text-center sm:text-left mt-4 sm:mt-0 flex-grow">
            <h2 className="text-3xl font-bold text-white">{user.name}</h2>
            <div className="flex items-center justify-center sm:justify-start space-x-4 mt-2">
              <p className="flex items-center text-sm">
                <BuildingOfficeIcon className="w-4 h-4 mr-1.5 text-blue-300" />
                <span className="text-blue-200">{user.department}</span>
              </p>
              <p className="text-xs font-bold text-cyan-400 bg-cyan-500/20 px-2 py-0.5 rounded-full capitalize">
                {user.role}
              </p>
            </div>

            <div className="mt-6 border-t border-white/10 pt-6 space-y-3 text-sm">
                <p className="flex items-center">
                    <MailIcon className="w-5 h-5 mr-3 text-blue-300"/>
                    <span className="text-blue-200">{user.email || 'No email provided'}</span>
                </p>
                 <p className="flex items-center">
                    <PhoneIcon className="w-5 h-5 mr-3 text-blue-300"/>
                    <span className="text-blue-200">{user.phone || 'No phone provided'}</span>
                </p>
            </div>
            
            <button 
              onClick={onLogout}
              className="mt-6 flex items-center space-x-2 px-4 py-2 bg-slate-800/50 hover:bg-red-500/50 text-white rounded-md transition-colors duration-200 mx-auto sm:mx-0"
              aria-label="Logout"
            >
              <LogoutIcon className="w-5 h-5"/>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-scale { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in-scale { animation: fade-in-scale 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default ProfilePage;