import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from './Components/Header';
import Dashboard from './Pages/Dashboard';
import Inventory from './Pages/Inventory';
import MenuItems from './Pages/MenuItems';
import DailySales from './Pages/DailySales'; 
import LoginPage from './Pages/LoginPage'; 
import useAuthStore from './store/useAuthStore'; 
import OwnerSideBar from './Components/OwnerSideBar';
import StaffSideBar from './Components/StaffSideBar';
import OwnerProfile from './Users/OwnerProfile';
import StaffProfile from './Users/StaffProfile';

function App() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const setInventoryItems = useAuthStore((state) => state.setInventoryItems);
  
  const [searchQuery, setSearchQuery] = useState('');
  const isOwner = user?.role?.toUpperCase() === 'OWNER';

  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('fb_active_tab') || 'dashboard';
  });

  useEffect(() => {
    const fetchGlobalInventory = async () => {
      if (!token) return;
      try {
        const response = await axios.get('http://localhost:5000/api/inventory/all', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setInventoryItems(response.data); 
      } catch (error) {
        console.error("Inventory load error:", error);
      }
    };

    fetchGlobalInventory();
  }, [token, setInventoryItems]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('fb_active_tab', activeTab);
      const currentTabName = activeTab === 'menuitems' ? 'MENU ITEMS' : activeTab.toUpperCase();
      document.title = `F&B SHOP | ${currentTabName}`;
    }
  }, [activeTab, token]);

  if (!token) {
    return <LoginPage />; 
  }

  return (
    <div className="w-full min-h-screen bg-[#F5EFE6] flex text-[#4A2E1B] font-sans antialiased">
      
      {isOwner ? (
        <OwnerSideBar activeTab={activeTab} setActiveTab={setActiveTab} />
      ) : (
        <StaffSideBar activeTab={activeTab} setActiveTab={setActiveTab} />
      )}

      <div className="flex-1 flex flex-col min-h-screen">
        
        <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

        <div className="p-6 flex-1">
          {activeTab === 'dashboard' && <Dashboard />} 
          {activeTab === 'inventory' && <Inventory />} 
          {activeTab === 'menuitems' && <MenuItems />}
          
          {activeTab === 'profile' && (isOwner ? <OwnerProfile /> : <StaffProfile />)}
          {activeTab === 'dailysales' && (isOwner ? <DailySales /> : <Dashboard />)}
        </div>

      </div>
    </div>
  );
}

export default App;