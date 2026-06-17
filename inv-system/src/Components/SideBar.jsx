import React from 'react';
import useAuthStore from '../store/useAuthStore'; 

function SideBar({ activeTab, setActiveTab }) {
  const role = useAuthStore((state) => state.role);
  const isOwner = role?.toUpperCase() === 'OWNER';

  return (
    <div className="w-64 bg-[#FAF6F0] border-r-2 border-[#8B7355]/30 flex flex-col h-screen sticky top-0 select-none justify-between">
      
      <div className="p-6 w-full">
        <h1 className="text-2xl font-serif font-black tracking-tight text-[#4A2E1B] uppercase border-b-4 border-[#8B5A2B] pb-4 mb-6 text-center">
          F&B SHOP
        </h1>
        
        <div className="flex flex-col gap-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full text-left p-3 text-xs uppercase tracking-wider rounded-xl border-2 transition-all duration-200 ${
              activeTab === 'dashboard'
                ? 'bg-[#8B5A2B] border-[#4A2E1B] font-black text-white shadow-[3px_3px_0px_0px_rgba(74,46,27,1)]'
                : 'border-transparent font-black text-[#8B7355] hover:bg-[#F5E6D3] hover:text-[#4A2E1B]'
            }`}
          >
            📊 Dashboard
          </button>
          
          {isOwner && (
            <button 
              onClick={() => setActiveTab('dailysales')}
              className={`w-full text-left p-3 text-xs uppercase tracking-wider rounded-xl border-2 transition-all duration-200 ${
                activeTab === 'dailysales'
                  ? 'bg-[#7A3E1F] border-[#4A2E1B] font-black text-white shadow-[3px_3px_0px_0px_rgba(74,46,27,1)]'
                  : 'border-transparent font-black text-red-800 hover:bg-[#F5DED3] hover:text-[#4A2E1B]'
              }`}
            >
              💵 Daily Sales
            </button>
          )}

          <button 
            onClick={() => setActiveTab('inventory')}
            className={`w-full text-left p-3 text-xs uppercase tracking-wider rounded-xl border-2 transition-all duration-200 ${
              activeTab === 'inventory'
                ? 'bg-[#8B5A2B] border-[#4A2E1B] font-black text-white shadow-[3px_3px_0px_0px_rgba(74,46,27,1)]'
                : 'border-transparent font-black text-[#8B7355] hover:bg-[#F5E6D3] hover:text-[#4A2E1B]'
            }`}
          >
            📦 Inventory Stock
          </button>
          
          <button 
            onClick={() => setActiveTab('menuitems')}
            className={`w-full text-left p-3 text-xs uppercase tracking-wider rounded-xl border-2 transition-all duration-200 ${
              activeTab === 'menuitems'
                ? 'bg-[#8B5A2B] border-[#4A2E1B] font-black text-white shadow-[3px_3px_0px_0px_rgba(74,46,27,1)]'
                : 'border-transparent font-black text-[#8B7355] hover:bg-[#F5E6D3] hover:text-[#4A2E1B]'
            }`}
          >
            📋 Café Menu List
          </button>
        </div>
      </div>

      <div className="p-6 w-full border-t border-[#8B7355]/10 bg-[#F5E6D3]/10 rounded-b-xl">
        <button 
          onClick={() => setActiveTab('profile')}
          className={`w-full text-left p-3 text-xs uppercase tracking-wider rounded-xl border-2 transition-all duration-200 ${
            activeTab === 'profile'
              ? 'bg-[#4A2E1B] border-[#2C1A0E] font-black text-white shadow-[3px_3px_0px_0px_rgba(44,26,14,1)]'
              : 'border-transparent font-black text-[#8B7355] hover:bg-[#F5E6D3] hover:text-[#4A2E1B]'
          }`}
        >
          👤 Profile Info
        </button>
      </div>

    </div>
  );
}

export default SideBar;