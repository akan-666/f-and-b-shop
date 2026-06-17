import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom'; 
import useAuthStore from '../store/useAuthStore'; 

function Header() {
  const user = useAuthStore((state) => state.token ? state.user : null); 
  const role = useAuthStore((state) => state.role);
  const logout = useAuthStore((state) => state.logout);

  const [isLogOutModalOpen, setIsLogOutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [headerAvatarPic, setHeaderAvatarPic] = useState(() => {
    return localStorage.getItem(`fb_avatar_${user?.username || 'guest'}`);
  });

  const [isImageZoomOpen, setIsImageZoomOpen] = useState(false);

  useEffect(() => {
    const syncHeaderAvatar = () => {
      const updatedPic = localStorage.getItem(`fb_avatar_${user?.username || 'guest'}`);
      setHeaderAvatarPic(updatedPic);
    };
    window.addEventListener('storage', syncHeaderAvatar);
    return () => window.removeEventListener('storage', syncHeaderAvatar);
  }, [user]);

  const userInitial = user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U';

  const handleConfirmLogOutExecute = () => {
    setIsLogOutModalOpen(false); 
    setIsLoggingOut(true); 

    setTimeout(() => {
      logout(); 
      setIsLoggingOut(false);
      window.location.href = '/f-and-b-shop/login'; 
    }, 2500);
  };

  return (
    <div className="h-16 bg-[#FAF6F0] border-b-2 border-[#8B7355]/30 flex items-center justify-end px-6 sticky top-0 z-10 select-none">
      
      <div className="flex items-center gap-6">
        
        <div className="flex items-center gap-3 pl-4">
          
          {headerAvatarPic ? (
            <img 
              src={headerAvatarPic} 
              alt="User Avatar" 
              onClick={() => setIsImageZoomOpen(true)} 
              className="w-8 h-8 rounded-full border-2 border-[#4A2E1B] object-cover bg-white shadow-sm cursor-pointer hover:scale-110 active:scale-95 transition-transform"
              title="Click to view profile picture"
            />
          ) : (
            <div className="w-8 h-8 bg-[#F5E6D3] border-2 border-[#4A2E1B] rounded-full flex items-center justify-center text-xs font-black text-[#4A2E1B] shadow-sm uppercase">
              {userInitial}
            </div>
          )}

          <div className="flex flex-col text-left">
            <span className="text-sm font-serif font-black text-[#4A2E1B] leading-tight">
              {user?.fullName || 'Active User'}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7355]">
              {role || 'OWNER'}
            </span>
          </div>
        </div>

        <button
          onClick={() => setIsLogOutModalOpen(true)}
          className="border-2 border-red-700 bg-white hover:bg-red-50 text-red-700 font-black text-[11px] px-3 py-1.5 rounded-xl uppercase tracking-wider active:scale-95 transition-all shadow-[2px_2px_0px_0px_rgba(185,28,28,1)]"
        >
          LOG OUT
        </button>

      </div>

      {isLogOutModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60] animate-fade-in">
          <div className="bg-[#FAF6F0] border-4 border-[#4A2E1B] rounded-3xl w-full max-w-sm p-6 shadow-[10px_10px_0px_0px_rgba(74,46,27,1)] text-center relative">
            <button onClick={() => setIsLogOutModalOpen(false)} className="absolute top-4 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-sm font-black">✕</button>
            
            <div className="mb-6 mt-2">
              <span className="text-4xl">🚪</span>
              <h3 className="text-xl font-serif font-black text-[#4A2E1B] uppercase tracking-tight mt-2">Sign Out</h3>
              <p className="text-xs text-[#8B7355] font-bold mt-2 leading-relaxed">
                Are you sure you want to log out of F&B Shop System? This will close your active session.
              </p>
            </div>

            <div className="flex gap-3 text-xs uppercase font-black">
              <button 
                type="button" 
                onClick={() => setIsLogOutModalOpen(false)} 
                className="flex-1 py-3 bg-white border-2 border-[#4A2E1B] hover:bg-gray-100 rounded-xl text-[#4A2E1B] transition-transform active:scale-95 font-black"
              >
                No
              </button>
              <button 
                type="button" 
                onClick={handleConfirmLogOutExecute} 
                className="flex-1 py-3 bg-red-700 text-white border-2 border-red-950 hover:bg-red-800 rounded-xl shadow-[4px_4px_0px_0px_rgba(74,46,27,1)] transition-transform active:scale-95 font-black"
              >
                Yes
              </button>
            </div>

          </div>
        </div>
      )}

      {isImageZoomOpen && headerAvatarPic && createPortal(
        <div 
          onClick={() => setIsImageZoomOpen(false)} 
          className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[999999] animate-fade-in cursor-zoom-out select-none"
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="bg-[#FAF6F0] border-4 border-[#4A2E1B] rounded-3xl p-4 shadow-[12px_12px_0px_0px_rgba(74,46,27,1)] max-w-md w-full relative animate-scale-up cursor-default"
          >
            <button 
              onClick={() => setIsImageZoomOpen(false)} 
              className="absolute top-3 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-base font-black transition-colors"
            >
              ✕
            </button>
            
            <div className="text-left mb-3 pb-2 border-b border-[#8B7355]/20">
              <h4 className="text-sm font-serif font-black text-[#4A2E1B] uppercase tracking-tight">
                {user?.fullName || 'Active Profile'}
              </h4>
              <p className="text-[10px] font-bold text-[#8B7355] uppercase tracking-wider">
                Identity Profile View
              </p>
            </div>

            <div className="bg-white border-2 border-[#4A2E1B] rounded-2xl overflow-hidden shadow-inner flex items-center justify-center aspect-square">
              <img 
                src={headerAvatarPic} 
                alt="Profile Large View" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>,
        document.body
      )}

      {isLoggingOut && createPortal(
        <div className="fixed inset-0 bg-[#2C1A0E]/95 backdrop-blur-md flex flex-col items-center justify-center z-[9999999] select-none animate-fade-in">
          <div className="w-16 h-16 border-8 border-t-[#8B5A2B] border-r-[#1F1108] border-b-[#1F1108] border-l-[#1F1108] rounded-full animate-spin shadow-2xl"></div>
          <h2 className="text-white font-serif font-black text-sm uppercase tracking-widest mt-6 animate-pulse">
            Logging out...
          </h2>
          <p className="text-[#8B7355] font-bold text-[10px] uppercase tracking-wider mt-1">
            Please wait a moment.
          </p>
        </div>,
        document.body
      )}

    </div>
  );
}

export default Header;