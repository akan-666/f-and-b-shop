import React, { useState } from 'react';

function DailySales() {
  const salesHistory = [
    { id: "TXN-9021", time: "08:14 AM", items: "2x Caramel Macchiato, 1x Croissant", total: 490.00, method: "Cash" },
    { id: "TXN-9022", time: "10:32 AM", items: "1x Espresso Blend, 1x Choco Muffins", total: 280.00, method: "GCash" },
    { id: "TXN-9023", time: "01:45 PM", items: "3x Iced Americano, 2x Chocolate Cake", total: 780.00, method: "GCash" },
    { id: "TXN-9024", time: "04:20 PM", items: "1x Matcha Latte, 1x Egg Sandwich", total: 240.00, method: "Cash" },
  ];

  const totalGainedToday = salesHistory.reduce((sum, item) => sum + item.total, 0);

  const categoryBreakdown = [
    { category: 'Espresso Drinks', revenue: 4200, percentage: '55%', color: 'bg-[#4A2E1B]' },
    { category: 'Non-Caffeine', revenue: 1500, percentage: '20%', color: 'bg-[#8B5A2B]' },
    { category: 'Pastries & Food', revenue: 1976, percentage: '25%', color: 'bg-[#DBC4AD]' },
  ];

  return (
    <div className="space-y-6 animate-fade-in text-left pb-12">
      
      <div className="border-b-2 border-[#8B5A2B]/20 pb-4 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-serif font-black text-[#4A2E1B] uppercase tracking-wide">
            💵 Daily Sales Record
          </h2>
          <p className="text-xs text-[#8B7355] font-bold">Track today's cafe orders and total revenue.</p>
        </div>
        <span className="text-[10px] font-black uppercase bg-red-800 text-white px-3 py-1 rounded-full tracking-widest shadow-sm animate-pulse">
          Owner View
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-[#FAF6F0] border-2 border-[#4A2E1B] p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(74,46,27,1)] relative overflow-hidden">
          <p className="text-[10px] font-black uppercase text-[#8B7355] tracking-wider">Today's Total Income</p>
          <h3 className="text-4xl font-serif font-black text-[#4A2E1B] mt-1">₱{totalGainedToday.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
          <div className="text-[9px] text-emerald-700 font-black mt-4 flex items-center gap-1">
            <span>Sales total updated</span>
          </div>
        </div>

        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(139,115,85,1)]">
          <p className="text-[10px] font-black uppercase text-[#8B7355] tracking-wider">GCash Payments</p>
          <h3 className="text-3xl font-serif font-black text-blue-800 mt-1">₱1,060.00</h3>
          <p className="text-[10px] text-[#8B7355] font-bold mt-4">2 completed digital sales</p>
        </div>

        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(139,115,85,1)]">
          <p className="text-[10px] font-black uppercase text-[#8B7355] tracking-wider">Cash Payments</p>
          <h3 className="text-3xl font-serif font-black text-emerald-800 mt-1">₱730.00</h3>
          <p className="text-[10px] text-[#8B7355] font-bold mt-4">2 completed walk-in sales</p>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] rounded-xl p-5 shadow-sm lg:col-span-2 overflow-x-auto">
          <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#4A2E1B] border-b border-[#8B7355]/20 pb-2 mb-4">
            📜 Recent Transaction Logs
          </h3>
          
          <table className="w-full text-left text-xs font-bold text-[#4A2E1B]">
            <thead>
              <tr className="border-b-2 border-[#8B7355]/40 text-[9px] uppercase text-[#8B7355] tracking-wider">
                <th className="pb-2">Transaction ID</th>
                <th className="pb-2">Time</th>
                <th className="pb-2">Items Purchased</th>
                <th className="pb-2">Payment Method</th>
                <th className="pb-2 text-right">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#8B7355]/10">
              {salesHistory.map((txn) => (
                <tr key={txn.id} className="hover:bg-[#F5E6D3]/20">
                  <td className="py-3 font-mono text-[10px] text-amber-900">{txn.id}</td>
                  <td className="py-3 font-normal text-gray-500">{txn.time}</td>
                  <td className="py-3 text-gray-700 font-medium">{txn.items}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-black border ${
                      txn.method === 'GCash' ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-orange-50 border-orange-200 text-orange-800'
                    }`}>
                      {txn.method}
                    </span>
                  </td>
                  <td className="py-3 text-right font-black text-gray-900">₱{txn.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] rounded-xl p-5 shadow-sm lg:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#4A2E1B] border-b border-[#8B7355]/20 pb-2 mb-4">
              📊 Product Category Breakdown
            </h3>
            <div className="space-y-4 pt-2">
              {categoryBreakdown.map((item, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-black text-[#4A2E1B]">
                    <span>{item.category}</span>
                    <span className="text-[#8B7355]">₱{item.revenue} ({item.percentage})</span>
                  </div>
                  <div className="w-full bg-[#E6D5C3] h-2 rounded-full overflow-hidden border border-[#8B7355]/20">
                    <div className={`${item.color} h-full rounded-full`} style={{ width: item.percentage }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/60 p-3 border border-[#8B7355]/20 rounded-xl text-[10px] text-[#8B7355] font-bold mt-6 leading-relaxed">
            💡 <span className="text-[#4A2E1B] font-black">Summary:</span> Espresso drinks are the most popular category and bring in the highest sales for today.
          </div>
        </div>

      </div>

    </div>
  );
}

export default DailySales;