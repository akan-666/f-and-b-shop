import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

function Dashboard() {
  const token = useAuthStore((state) => state.token);
  const role = useAuthStore((state) => state.role);
  const inventoryItems = useAuthStore((state) => state.inventoryItems) || [];
  const setInventoryItems = useAuthStore((state) => state.setInventoryItems);

  const [liveTime, setLiveTime] = useState('');
  const [liveDate, setLiveDate] = useState('');

  const isOwner = role?.toUpperCase() === 'OWNER';

  const liveOrders = [
    { id: "TRN-9024", time: "04:20 PM", items: "1x Matcha Latte, 1x Egg Sandwich", status: "Preparing", type: "Dine-In" },
    { id: "TRN-9023", time: "01:45 PM", items: "3x Iced Americano, 2x Chocolate Cake", status: "Completed", type: "Take-Out" },
    { id: "TRN-9022", time: "10:32 AM", items: "1x Espresso Blend, 1x Choco Muffins", status: "Completed", type: "Dine-In" },
    { id: "TRN-9021", time: "08:14 AM", items: "2x Caramel Macchiato, 1x Croissant", status: "Completed", type: "Take-Out" },
  ];

  useEffect(() => {
    const fetchOnDashboardLoad = async () => {
      if (!token) return;
      try {
        const response = await axios.get('http://localhost:5000/api/inventory/all', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setInventoryItems(response.data);
      } catch (error) {
        console.error("Dashboard load error:", error);
      }
    };
    
    fetchOnDashboardLoad();
  }, [token, setInventoryItems]);

  useEffect(() => {
    const updateClock = () => {
      const optionsTime = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Manila' };
      const optionsDate = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Manila' };
      
      const now = new Date();
      setLiveTime(new Intl.DateTimeFormat('en-US', optionsTime).format(now));
      setLiveDate(new Intl.DateTimeFormat('en-US', optionsDate).format(now));
    };

    updateClock();
    const intervalId = setInterval(updateClock, 1000);
    return () => clearInterval(intervalId);
  }, []);

  const criticalCount = inventoryItems.filter(
    (item) => item?.status === 'Critical' || item?.status === 'Low'
  ).length;             

  const isCritical = criticalCount > 0;

  const revenueData = [
    { day: 'Mon', amount: 4200, height: '45%' },
    { day: 'Tue', amount: 5100, height: '55%' },
    { day: 'Wed', amount: 4800, height: '50%' },
    { day: 'Thu', amount: 6200, height: '70%' },
    { day: 'Fri', amount: 7100, height: '85%' },
    { day: 'Sat', amount: 8900, height: '95%' },
    { day: 'Sun', amount: 7676, height: '80%', active: true },
  ];

  return (
    <div className="space-y-6 animate-fade-in text-left pb-12">
      
      <div className="border-b-2 border-[#8B5A2B]/20 pb-4">
        <h2 className="text-2xl font-serif font-black text-[#4A2E1B] uppercase tracking-wide">
          F&B Shop Dashboard
        </h2>
        <p className="text-xs text-[#8B7355] font-bold">Overview of current shop activities and recent system updates.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isOwner ? (
          <div className="bg-[#FAF6F0] border-2 border-[#8B7355] p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(139,115,85,1)]">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-black uppercase text-[#8B7355] tracking-wider">Total Sales Today</p>
                <h3 className="text-3xl font-serif font-black text-[#4A2E1B] mt-1">₱7,666.67</h3>
              </div>
              <span className="text-xl p-2 bg-[#F5E6D3] rounded-lg border border-[#8B7355]/30">💰</span>
            </div>
            <p className="text-[10px] text-emerald-700 font-black mt-4">↑ Higher than yesterday</p>
          </div>
        ) : (
          <div className="bg-[#FAF6F0] border-2 border-[#8B7355] p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(139,115,85,1)] flex flex-col justify-center">
            <p className="text-[10px] font-black uppercase text-[#8B7355] tracking-wider">Active User</p>
            <h3 className="text-xl font-serif font-black text-[#4A2E1B] mt-1 uppercase">Staff Dashboard</h3>
            <p className="text-[9px] text-[#8B7355] font-bold mt-2">Manage customer orders and prepare items below.</p>
          </div>
        )}

        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(139,115,85,1)]">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black uppercase text-[#8B7355] tracking-wider">Total Inventory Items</p>
              <h3 className="text-3xl font-serif font-black text-[#4A2E1B] mt-1">{inventoryItems.length} Items</h3>
            </div>
            <span className="text-xl p-2 bg-[#F5E6D3] rounded-lg border border-[#8B7355]/30">📦</span>
          </div>
          <p className="text-[10px] text-[#8B7355] font-bold mt-4">{inventoryItems.length} items active in stock list</p>
        </div>

        <div className={`p-5 rounded-xl border-2 border-[#8B7355] shadow-[4px_4px_0px_0px_rgba(139,115,85,1)] border-l-8 transition-colors ${
          isCritical ? 'border-l-red-600 bg-[#FFF5F5]' : 'border-l-[#8B5A2B] bg-[#FAF6F0]'
        }`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-[#4A2E1B]">
                Stock Warnings
              </p>
              <h3 className="text-3xl font-serif font-black text-[#4A2E1B] mt-1">
                {isCritical ? `${criticalCount} Critical Alerts` : '0 Warnings'}
              </h3>
            </div>
            <span className="text-xl p-1 bg-white/50 rounded-lg border border-[#8B7355]/20">{isCritical ? '⚠️' : '✅'}</span>
          </div>
          <p className={`text-[10px] font-black mt-4 ${isCritical ? 'text-red-600 animate-pulse' : 'text-emerald-700'}`}>
            {isCritical ? 'Items need to be restocked immediately.' : 'All items are at safe stock levels.'}
          </p>
        </div>
      </div>

      <div className="bg-[#FAF6F0] border-2 border-[#8B7355] rounded-xl p-5 shadow-sm">
        <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#4A2E1B] border-b border-[#8B7355]/20 pb-3 mb-4">
          Low Stock Alerts
        </h3>
        <div className="space-y-3 text-xs font-bold">
          {!isCritical ? (
            <div className="flex justify-between items-center bg-emerald-50 p-3 rounded-lg border border-emerald-200 text-emerald-900">
              <span>✅ All stock levels are completely stable.</span>
              <span className="text-[#8B7355] text-[10px] font-black">Normal</span>
            </div>
          ) : (
            inventoryItems
              .filter((item) => item?.status === 'Critical' || item?.status === 'Low')
              .map((item) => (
                <div key={item.id} className={`flex justify-between items-center p-3 rounded-lg border ${
                  item.status === 'Critical' ? 'bg-red-50 border-red-200 text-red-900 animate-pulse' : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}>
                  {/* 🚀 FIXED MECHANICS: Dynamic sentence base sa kung Critical o Low ang status pre */}
                  <span>
                    ⚠️ Warning: <span className="underline font-black">{item.name}</span> {item.status === 'Critical' ? 'is critically low' : 'is low in stock'} ({item.stocks} left).
                  </span>
                  <span className={`font-black uppercase text-[10px] tracking-wide bg-white px-2 py-0.5 border rounded ${
                    item.status === 'Critical' ? 'text-red-600 border-red-300' : 'text-amber-600 border-amber-300'
                  }`}>
                    Restock
                  </span>
                </div>
              ))
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] rounded-xl p-5 shadow-[4px_4px_0px_0px_rgba(139,115,85,1)] flex flex-col justify-between">
          <div className="border-b border-[#8B7355]/20 pb-2 mb-3">
            <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#4A2E1B]">
              Store Weather
            </h3>
          </div>
          <div className="flex items-center justify-between py-2">
            <div className="text-left">
              <h1 className="text-4xl font-serif font-black text-[#4A2E1B]">33°C</h1>
              <p className="text-[11px] text-amber-800 font-black uppercase tracking-wide mt-1">Partly Cloudy</p>
            </div>
            <span className="text-4xl animate-bounce">⛅</span>
          </div>
          <div className="bg-white/60 rounded-xl p-2.5 border border-[#8B7355]/20 text-[10px] font-bold text-[#8B7355] leading-relaxed">
            💡 <span>Note:</span> Hot weather might bring in more cold drink orders today.
          </div>
        </div>

        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] rounded-xl p-5 shadow-[4px_4px_0px_0px_rgba(139,115,85,1)] flex flex-col justify-between lg:col-span-2">
          <div className="border-b border-[#8B7355]/20 pb-2 mb-3">
            <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#4A2E1B]">
              Current Time
            </h3>
          </div>
          <div className="py-2 text-center lg:text-left flex flex-col lg:flex-row lg:items-center justify-between gap-2">
            <div>
              <h2 className="text-4xl font-serif font-black tracking-tight text-[#8B5A2B] drop-shadow-sm font-mono uppercase">
                {liveTime || '00:00:00 AM'}
              </h2>
              <p className="text-[11px] text-[#8B7355] font-black uppercase tracking-widest mt-1">
                📍 Philippine Standard Time
              </p>
            </div>
            <div className="text-center lg:text-right">
              <span className="bg-[#4A2E1B] text-white font-black text-[10px] px-3 py-1.5 rounded-xl uppercase tracking-wider shadow-sm">
                {liveDate || 'Loading...'}
              </span>
            </div>
          </div>
          <div className="border-t border-[#8B7355]/10 pt-2 text-[9px] text-[#8B7355] font-bold uppercase tracking-wider text-right italic">
            Live time sync active
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] rounded-xl p-5 shadow-sm lg:col-span-2 overflow-x-auto">
          <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#4A2E1B] border-b border-[#8B7355]/20 pb-2 mb-4">
            Live Order Queue
          </h3>
          
          <table className="w-full text-left text-xs font-bold text-[#4A2E1B]">
            <thead>
              <tr className="border-b-2 border-[#8B7355]/40 text-[9px] uppercase text-[#8B7355] tracking-wider">
                <th className="pb-2">Order ID</th>
                <th className="pb-2">Time</th>
                <th className="pb-2">Items to Prepare</th>
                <th className="pb-2">Type</th>
                <th className="pb-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#8B7355]/10">
              {liveOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#F5E6D3]/20">
                  <td className="py-3 font-mono text-[10px] text-amber-900">{order.id}</td>
                  <td className="py-3 font-normal text-gray-500">{order.time}</td>
                  <td className="py-3 text-gray-800 font-black">{order.items}</td>
                  <td className="py-3">
                    <span className="text-[9px] uppercase text-[#8B7355] tracking-wide bg-white px-2 py-0.5 rounded border border-[#8B7355]/20">
                      {order.type}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-black ${
                      order.status === 'Preparing' 
                        ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse' 
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-1">
          {isOwner ? (
            <div className="bg-[#FAF6F0] border-2 border-[#8B7355] rounded-xl p-5 shadow-sm h-full flex flex-col justify-between">
              <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#4A2E1B] border-b border-[#8B7355]/20 pb-2 mb-4">
                Weekly Sales Chart
              </h3>
              <div className="h-32 flex items-end justify-between gap-2 pt-2 px-2 border-b-2 border-[#8B7355]">
                {revenueData.slice(3, 7).map((data, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center h-full justify-end relative group">
                    <div style={{ height: data.height }} className={`w-full max-w-[28px] rounded-t-sm border-t border-x ${data.active ? 'bg-[#8B5A2B]' : 'bg-[#E6D5C3]'}`} />
                    <span className="text-[8px] text-[#8B7355] font-black mt-1 uppercase">{data.day}</span>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-gray-500 italic mt-4 font-bold">Open Daily Sales tab for more info.</p>
            </div>
          ) : (
            <div className="bg-[#FAF6F0] border-2 border-[#8B7355] rounded-xl p-5 shadow-sm h-full flex flex-col justify-between">
              <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#4A2E1B] border-b border-[#8B7355]/20 pb-2 mb-2">
                📌 Fulfillment Guide
              </h3>
              <div className="bg-amber-50/60 p-3.5 border border-amber-200 text-[#4A2E1B] font-bold text-xs rounded-xl space-y-2 leading-relaxed">
                <p>• Finish pending orders based on time priority.</p>
                <p>• Check stock levels if item alerts pop up.</p>
                <p>• Update order status as soon as you serve it.</p>
              </div>
              <div className="h-1"></div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

export default Dashboard;