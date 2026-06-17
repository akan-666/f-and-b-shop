import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom'; 
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

function ProfileInfo() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.role);

  const [profilePic, setProfilePic] = useState(() => {
    const cachedPic = localStorage.getItem(`fb_avatar_${user?.username || 'guest'}`);
    return cachedPic || null;
  });

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ type: 'warning', title: '', message: '' });

  useEffect(() => {
    const handleStorageSync = () => {
      const updatedPic = localStorage.getItem(`fb_avatar_${user?.username || 'guest'}`);
      setProfilePic(updatedPic);
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, [user]);

  const triggerCustomAlert = (type, title, message) => {
    setAlertConfig({ type, title, message });
    setIsAlertModalOpen(true);
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      triggerCustomAlert('warning', 'File Too Large', 'Please select an image smaller than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      setProfilePic(base64String);
      localStorage.setItem(`fb_avatar_${user?.username || 'guest'}`, base64String);
      
      window.dispatchEvent(new Event('storage'));
      triggerCustomAlert('success', 'Success', 'Profile picture updated.');
    };
    reader.readAsDataURL(file);
  };

  const handlePasswordChangeSubmit = async (e) => {
    e.preventDefault();

    if (!oldPassword || !newPassword || !confirmNewPassword) {
      triggerCustomAlert('warning', 'Missing Fields', 'Please fill in all the password fields.');
      return;
    }

    if (newPassword.length < 8) {
      triggerCustomAlert('warning', 'Weak Password', 'Your new password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      triggerCustomAlert('warning', 'Password Mismatch', 'Passwords do not match.');
      return;
    }

    setIsUpdating(true);

    try {
      const response = await axios.put('http://localhost:5000/api/inventory/change-password', {
        oldPassword,
        newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 200) {
        triggerCustomAlert('success', 'Success', 'Your password has been updated.');
        clearPasswordInputs();
      }
    } catch (error) {
      if (error.response && error.response.status === 401) {
        triggerCustomAlert('error', 'Update Failed', 'The current password you entered is incorrect.');
      } else {
        triggerCustomAlert('error', 'Server Error', 'Could not update password.');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const clearPasswordInputs = () => {
    setOldPassword(''); setNewPassword(''); setConfirmNewPassword('');
    setShowOldPass(false); setShowNewPass(false); setShowConfirmPass(false);
  };

  return (
    <div className="space-y-6 text-left animate-fade-in pb-12 relative">
      
      <div className="border-b-2 border-[#8B5A2B]/20 pb-4">
        <h2 className="text-2xl font-serif font-black text-[#4A2E1B] uppercase tracking-wide">
          👤 Profile Settings
        </h2>
        <p className="text-xs text-[#8B7355] font-bold">Manage your personal profile details and account password security.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(139,115,85,1)] lg:col-span-1 space-y-4">
          <div className="text-center pb-4 border-b border-[#8B7355]/20 flex flex-col items-center">
            
            <div className="relative group w-20 h-20 mb-2">
              {profilePic ? (
                <img 
                  src={profilePic} 
                  alt="Profile" 
                  className="w-20 h-20 rounded-full border-4 border-[#4A2E1B] object-cover bg-white shadow-md"
                />
              ) : (
                <div className="w-20 h-20 bg-[#F5E6D3] border-4 border-[#4A2E1B] rounded-full flex items-center justify-center text-3xl font-black text-[#4A2E1B] shadow-md uppercase">
                  {user?.fullName?.charAt(0) || 'U'}
                </div>
              )}
              
              <label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-[10px] text-white font-black uppercase opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity duration-200 select-none border-2 border-dashed border-white/60">
                Change
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageFileChange} 
                  className="hidden" 
                />
              </label>
            </div>

            <h3 className="text-base font-serif font-black text-[#4A2E1B] mt-2">
              {user?.fullName || 'Active User'}
            </h3>
            <span className="text-[10px] font-black uppercase bg-[#8B5A2B] text-white px-2.5 py-0.5 rounded-full mt-1 inline-block tracking-wider">
              {role || 'OWNER'}
            </span>
          </div>

          <div className="space-y-3 text-xs font-bold text-[#4A2E1B]">
            <div>
              <p className="text-[9px] uppercase text-[#8B7355] tracking-wider">Username Account</p>
              <p className="bg-white p-2 border border-[#8B7355]/20 rounded-lg mt-0.5 font-mono text-gray-700">
                {user?.username || 'no_username_found'}
              </p>
            </div>
            <div>
              <p className="text-[9px] uppercase text-[#8B7355] tracking-wider">Registered Full Name</p>
              <p className="bg-white p-2 border border-[#8B7355]/20 rounded-lg mt-0.5 text-gray-700">
                {user?.fullName || 'No registered name found'}
              </p>
            </div>
            <div>
              <p className="text-[9px] uppercase text-[#8B7355] tracking-wider">Account Status</p>
              {/* 🚀 FIXED LOGIC: Ginawang Active Now pre */}
              <p className="bg-white p-2 border border-[#8B7355]/20 rounded-lg mt-0.5 text-emerald-700">
                Active Now
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(139,115,85,1)] lg:col-span-2">
          <div className="border-b border-[#8B7355]/20 pb-2 mb-4">
            <h4 className="text-xs font-serif font-black uppercase tracking-wider text-[#4A2E1B]">
              🔑 Change Account Password
            </h4>
          </div>

          <form onSubmit={handlePasswordChangeSubmit} className="space-y-4">
            <div className="flex flex-col gap-1 relative">
              <label className="text-[10px] font-black uppercase text-[#4A2E1B]">Current Password</label>
              <div className="relative w-full">
                <input required type={showOldPass ? "text" : "password"} placeholder="••••••••" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full p-3 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-xs font-bold text-[#4A2E1B] pr-10 font-mono" />
                <button type="button" onClick={() => setShowOldPass(!showOldPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm select-none">
                  {showOldPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 relative">
                <label className="text-[10px] font-black uppercase text-[#4A2E1B]">New Password</label>
                <div className="relative w-full">
                  <input required type={showNewPass ? "text" : "password"} placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full p-3 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-xs font-bold text-[#4A2E1B] pr-10 font-mono" />
                  <button type="button" onClick={() => setShowNewPass(!showNewPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm select-none">
                    {showNewPass ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-1 relative">
                <label className="text-[10px] font-black uppercase text-[#4A2E1B]">Confirm New Password</label>
                <div className="relative w-full">
                  <input required type={showConfirmPass ? "text" : "password"} placeholder="••••••••" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} className="w-full p-3 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-xs font-bold text-[#4A2E1B] pr-10 font-mono" />
                  <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm select-none">
                    {showConfirmPass ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3 border-t border-[#8B7355]/10">
              <button type="button" onClick={clearPasswordInputs} className="px-4 py-2 rounded-xl font-black text-xs uppercase text-[#8B7355] hover:bg-[#F5E6D3]">
                Clear
              </button>
              <button type="submit" disabled={isUpdating} className={`px-5 py-2 bg-[#4A2E1B] text-white rounded-xl font-black text-xs uppercase shadow-md transition-all ${
                isUpdating ? 'bg-gray-400 cursor-not-allowed scale-95' : 'hover:bg-[#5C3A21] active:scale-95'
              }`}>
                {isUpdating ? 'Saving...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {isAlertModalOpen && createPortal(
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-[99999] animate-fade-in select-none">
          <div className={`bg-[#FAF6F0] border-4 rounded-3xl w-full max-w-sm p-6 text-center relative transition-all ${
            alertConfig.type === 'success' ? 'border-emerald-700 shadow-[10px_10px_0px_0px_rgba(4,120,87,1)]' :
            alertConfig.type === 'error' ? 'border-rose-700 shadow-[10px_10px_0px_0px_rgba(185,28,28,1)]' :
            'border-amber-600 shadow-[10px_10px_0px_0px_rgba(217,119,6,1)]'
          }`}>
            <div className="mb-5 mt-2">
              {/* 🚀 FIXED LOGIC: Ginawang check emoji kapag success pre */}
              <span className="text-5xl inline-block animate-bounce">
                {alertConfig.type === 'success' ? '✅' : alertConfig.type === 'error' ? '❌' : '⚠️'}
              </span>
              <h3 className={`text-xl font-serif font-black uppercase tracking-tight mt-3 ${
                alertConfig.type === 'success' ? 'text-emerald-800' :
                alertConfig.type === 'error' ? 'text-rose-800' :
                'text-amber-800'
              }`}>
                {alertConfig.title}
              </h3>
              <p className="text-xs text-[#4A2E1B] font-bold mt-3 leading-relaxed px-2">
                {alertConfig.message}
              </p>
            </div>
            <div className="pt-2">
              <button 
                type="button" 
                onClick={() => setIsAlertModalOpen(false)} 
                className={`w-full py-3 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-transform active:scale-95 border-2 ${
                  alertConfig.type === 'success' ? 'bg-emerald-700 hover:bg-emerald-800 border-emerald-950 shadow-[4px_4px_0px_0px_rgba(4,120,87,0.4)]' :
                  alertConfig.type === 'error' ? 'bg-rose-700 hover:bg-rose-800 border-rose-950 shadow-[4px_4px_0px_0px_rgba(185,28,28,0.4)]' :
                  'bg-amber-600 hover:bg-amber-700 border-amber-800 shadow-[4px_4px_0px_0px_rgba(217,119,6,0.4)]'
                }`}
              >
                Okay
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}

export default ProfileInfo;