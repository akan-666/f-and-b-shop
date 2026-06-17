import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom'; 
import axios from 'axios';
import useAuthStore from '../store/useAuthStore'; 

function Inventory() {
  const token = useAuthStore((state) => state.token);
  const inventoryItems = useAuthStore((state) => state.inventoryItems) || []; 
  const setInventoryItems = useAuthStore((state) => state.setInventoryItems);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('All');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false); 
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState(null);

  const [editingItemId, setEditingItemId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('');
  const [currentStock, setCurrentStock] = useState(''); 
  const [unit, setUnit] = useState('Kg');
  const [reorderLevel, setReorderLevel] = useState('');  
  const [supplier, setSupplier] = useState('');
  const [itemStatus, setItemStatus] = useState('Good');

  const [restockAmount, setRestockAmount] = useState(''); 
  const [restockCritical, setRestockCritical] = useState(''); 
  const [targetItemUnit, setTargetItemUnit] = useState('Kg'); 

  const [isToastOpen, setIsToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [timeTick, setTimeTick] = useState(Date.now());

  const criticalItemsCount = inventoryItems.filter(item => item?.status === 'Critical' || item?.status === 'Low').length;
  const isInventoryCritical = criticalItemsCount > 0;

  const formatTimeAgo = (isoString) => {
    if (!isoString) return 'Restocked Just Now';
    const isIsoFormat = /^\d{4}-\d{2}-\d{2}/.test(isoString);
    if (!isIsoFormat) return 'Restocked Just Now';
    
    const now = new Date();
    const cleanISO = isoString.endsWith('Z') ? isoString.slice(0, -1) : isoString;
    const past = new Date(cleanISO);
    
    let diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);
    if (diffInSeconds < 0) diffInSeconds = 0; 

    if (diffInSeconds < 60) return 'Restocked just now';
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return diffInMinutes === 1 ? '1 min ago' : `${diffInMinutes} mins ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return diffInHours === 1 ? '1 hour ago' : `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return diffInDays === 1 ? '1 day ago' : `${diffInDays} days ago`;
  };

  useEffect(() => {
    const timer = setInterval(() => setTimeTick(Date.now()), 10000);
    return () => clearInterval(timer);
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/inventory/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInventoryItems(response.data); 
    } catch (error) {
      console.error("Error loading inventory:", error);
    }
  };

  useEffect(() => {
    if (token) fetchInventory();
  }, [token]);

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true); 

    const finalStockVal = currentStock === '' ? 0 : currentStock;
    const finalCriticalVal = reorderLevel === '' ? 0 : reorderLevel;
    const formattedStocks = `${finalStockVal} ${unit || 'Kg'}`;
    const formattedCritical = `${finalCriticalVal} ${unit || 'Kg'}`;

    const localISO = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, -1);

    const newItemPayload = {
      name: itemName,
      category: category || 'Beverages',
      stocks: formattedStocks,
      critical: formattedCritical,
      status: itemStatus || 'Good',
      supplier: supplier || 'General Supplier',
      date: localISO
    };

    try {
      await axios.post('http://localhost:5000/api/inventory/add', newItemPayload, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (error) {
      console.error("Add item error:", error);
    } finally {
      await fetchInventory(); 
      setIsModalOpen(false);
      resetForm();
      setToastMessage(`Item added successfully!`);
      setIsToastOpen(true);
      setIsSubmitting(false);
    }
  };

  const triggerRestockModal = (item) => {
    setEditingItemId(item.id);
    setItemName(item.name);
    const stockParts = item.stocks ? item.stocks.split(' ') : ['', 'Kg'];
    setRestockAmount(stockParts[0] || ''); 
    const currentUnit = stockParts[1] || 'Kg';
    const cleanUnitFormat = currentUnit.charAt(0).toUpperCase() + currentUnit.slice(1).toLowerCase();
    setTargetItemUnit(cleanUnitFormat); 
    const criticalParts = item.critical ? item.critical.split(' ') : ['', 'Kg'];
    setRestockCritical(criticalParts[0] || ''); 
    setIsRestockModalOpen(true);
  };

  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const finalFormattedStocks = `${restockAmount || 0} ${targetItemUnit}`;
    const finalFormattedCritical = `${restockCritical || 0} ${targetItemUnit}`;
    const pureAmountNumber = parseInt(restockAmount, 10) || 0;
    const pureCriticalThreshold = parseInt(restockCritical, 10) || 0;

    let calculatedStatus = 'Good'; 
    if (pureAmountNumber <= pureCriticalThreshold) {
      calculatedStatus = 'Critical';
    } else if (pureAmountNumber > pureCriticalThreshold && pureAmountNumber <= pureCriticalThreshold * 1.5) {
      calculatedStatus = 'Low';
    } else {
      calculatedStatus = 'Good';
    }

    try {
      await axios.put(`http://localhost:5000/api/inventory/restock/${editingItemId}`, {
        stocks: finalFormattedStocks,
        critical: finalFormattedCritical, 
        status: calculatedStatus
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (error) {
      console.error("Restock error:", error);
    } finally {
      await fetchInventory(); 
      setIsRestockModalOpen(false);
      setRestockAmount('');
      setRestockCritical('');
      setEditingItemId(null);
      setToastMessage(`Stocks updated successfully!`);
      setIsToastOpen(true);
      setIsSubmitting(false);
    }
  };

  const triggerEditModal = (item) => {
    setEditingItemId(item.id);
    setItemName(item.name);
    setCategory(item.category);
    const stockParts = item.stocks ? item.stocks.split(' ') : ['', 'Kg'];
    setCurrentStock(stockParts[0] || '');
    setUnit(stockParts[1] || 'Kg');
    const criticalParts = item.critical ? item.critical.split(' ') : ['', 'Kg'];
    setReorderLevel(criticalParts[0] || '');
    setSupplier(item.supplier);
    setItemStatus(item.status);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const formattedStocks = `${currentStock || 0} ${unit || 'Kg'}`;
    const formattedCritical = `${reorderLevel || 0} ${unit || 'Kg'}`;
    
    const editPayload = { 
      name: itemName, 
      category, 
      stocks: formattedStocks, 
      critical: formattedCritical, 
      status: itemStatus, 
      supplier 
    };

    try {
      const response = await axios.patch(`http://localhost:5000/api/inventory/edit/${editingItemId}`, editPayload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.status === 200) {
        fetchInventory(); 
        resetForm();
        setIsEditModalOpen(false);
        setToastMessage(`Item updated successfully!`);
        setIsToastOpen(true);
      }
    } catch (error) {
      console.error("Edit item error:", error);
    }
  };

  const triggerDeleteConfirmation = (id, currentName) => {
    setTargetDeleteId(id);
    setItemName(currentName);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDeleteExecute = async () => {
    try {
      const response = await axios.delete(`http://localhost:5000/api/inventory/delete/${targetDeleteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 200) {
        fetchInventory(); 
        setIsDeleteModalOpen(false); 
        setTargetDeleteId(null);
        setToastMessage(`Item deleted successfully!`);
        setIsToastOpen(true);
      }
    } catch (error) {
      console.error("Delete item error:", error);
    }
  };

  const resetForm = () => {
    setItemName(''); setCategory(''); setCurrentStock(''); setUnit('Kg'); setReorderLevel(''); setSupplier(''); setItemStatus('Good'); setEditingItemId(null);
  };

  const filteredItems = inventoryItems
    .filter((item) => {
      const matchesSearch = (item.name || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategoryFilter === 'All' || item.category === selectedCategoryFilter;
      const matchesStatus = selectedStatusFilter === 'All' || item.status === selectedStatusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      if (!a.date) return 1; if (!b.date) return -1;
      if (a.date.toLowerCase().includes('Just now')) return -1;
      if (b.date.toLowerCase().includes('Just now')) return 1;
      const timeA = new Date(a.date.endsWith('Z') ? a.date.slice(0, -1) : a.date).getTime();
      const timeB = new Date(b.date.endsWith('Z') ? b.date.slice(0, -1) : b.date).getTime();
      return timeB - timeA;
    });

  return (
    <div className="space-y-6 text-left animate-fade-in relative min-h-[calc(100vh-8rem)] pb-20">
      
      {isInventoryCritical ? (
        <div className="bg-[#FAF6F0] border-2 border-[#8B7355] p-4 rounded-xl flex items-center justify-between shadow-[4px_4px_0px_0px_rgba(139,115,85,1)]">
          <div className="flex items-center gap-8">
            <div>
              <h4 className="text-sm font-serif font-black uppercase tracking-tight text-red-600">Low Stock Warning</h4>
              <p className="text-xs text-[#8B7355] font-bold">There are currently {criticalItemsCount} items running low in storage.</p>
            </div>
            <span className="text-xs font-bold text-[#4A2E1B] italic">Please check the items below.</span>
          </div>
          <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="border-2 border-[#4A2E1B] bg-white font-black text-xs px-4 py-2 rounded-xl shadow-[3px_3px_0px_0px_rgba(74,46,27,1)] hover:bg-[#FAF6F0] active:scale-95 transition-all text-[#4A2E1B]">+ Add Item</button>
        </div>
      ) : (
        <div className="bg-emerald-50 border-2 border-emerald-600 p-4 rounded-xl flex items-center justify-between shadow-[4px_4px_0px_0px_rgba(16,185,129,0.4)]">
          <div className="flex items-center gap-3 text-emerald-900 font-bold text-xs">
            <span>✅</span>
            <span>All inventory categories are running at optimal levels.</span>
          </div>
          <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="border-2 border-emerald-700 bg-white font-black text-xs px-4 py-2 rounded-xl shadow-[3px_3px_0px_0px_rgba(4,120,87,1)] hover:bg-emerald-50 active:scale-95 transition-all text-emerald-700">+ Add Item</button>
        </div>
      )}

      <div className="bg-[#FAF6F0] border-2 border-[#8B7355] rounded-xl p-4 shadow-sm">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#8B7355]/20 mb-4">
          <h3 className="text-sm font-serif font-black uppercase tracking-wider text-[#4A2E1B]">All Inventory Items</h3>
          
          <div className="flex items-center flex-wrap md:flex-nowrap gap-3">
            <input 
              type="text" 
              placeholder="Search items..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="p-2 border-2 border-[#8B7355]/40 rounded-xl text-xs font-bold w-full md:w-48 focus:outline-none focus:border-[#4A2E1B] bg-white text-[#4A2E1B]"
            />
            <select 
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="p-2 border-2 border-[#8B7355]/40 rounded-xl text-xs font-black text-[#4A2E1B] focus:outline-none focus:border-[#4A2E1B] bg-white min-w-[115px]"
            >
              <option value="All">Categories</option>
              <option value="Beverages">Beverages</option>
              <option value="Dairy">Dairy</option>
              <option value="Food">Food</option>
              <option value="Meat">Meat</option>
              <option value="Vegetables">Vegetables</option>
            </select>
            <select 
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="p-2 border-2 border-[#8B7355]/40 rounded-xl text-xs font-black text-[#4A2E1B] focus:outline-none focus:border-[#4A2E1B] bg-white min-w-[95px]"
            >
              <option value="All">Status</option>
              <option value="Good">Good</option>
              <option value="Low">Low</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-bold border-collapse">
            <thead>
              <tr className="border-b-2 border-[#8B7355] bg-[#F5E6D3]/50 text-[#4A2E1B] uppercase tracking-wider">
                <th className="p-3 border border-[#8B7355]/20">Items</th>
                <th className="p-3 border border-[#8B7355]/20">Category</th>
                <th className="p-3 border border-[#8B7355]/20">Stocks</th>
                <th className="p-3 border border-[#8B7355]/20">Critical Lvl.</th>
                <th className="p-3 border border-[#8B7355]/20">Status</th>
                <th className="p-3 border border-[#8B7355]/20">Supplier</th>
                <th className="p-3 border border-[#8B7355]/20">Last Restocked</th> 
                <th className="p-3 border border-[#8B7355]/20 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-[#8B7355] italic font-medium bg-[#FAF6F0] border border-[#8B7355]/20">
                    🔍 No matching inventory rows found.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const liveCalculatedTimeLabel = formatTimeAgo(item.date);

                  return (
                    <tr key={item.id} className="border-b border-[#8B7355]/10 hover:bg-[#F5E6D3]/20 text-[#4A2E1B]">
                      <td className="p-3 border border-[#8B7355]/10 font-serif font-black">{item.name}</td>
                      <td className="p-3 border border-[#8B7355]/10">{item.category}</td>
                      <td className="p-3 border border-[#8B7355]/10 text-slate-950 font-black">{item.stocks}</td>
                      <td className="p-3 border border-[#8B7355]/10 text-[#8B7355]">{item.critical}</td>
                      <td className="p-3 border border-[#8B7355]/10">
                        <span className={`px-2 py-0.5 rounded-full font-black text-[10px] ${
                          item.status === 'Critical' ? 'bg-red-100 text-red-800' : item.status === 'Low' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                        }`}>{item.status}</span>
                      </td>
                      <td className="p-3 border border-[#8B7355]/10 text-[#8B7355]">{item.supplier}</td>
                      <td className="p-3 border border-[#8B7355]/10 font-medium italic text-brown-600">{liveCalculatedTimeLabel}</td> 
                      <td className="p-3 border border-[#8B7355]/10 text-center">
                        <div className="flex items-center justify-center gap-3 text-sm">
                          <button onClick={() => triggerEditModal(item)} className="hover:scale-125 transition-transform" title="Edit Item">📝</button>
                          <button onClick={() => triggerRestockModal(item)} className="hover:scale-125 transition-transform text-[#8B5A2B] font-bold" title="Restock Item">🔄</button>
                          <button onClick={() => triggerDeleteConfirmation(item.id, item.name)} className="hover:scale-125 transition-transform text-red-600 hover:text-red-800" title="Delete Item">🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && createPortal(
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-fade-in">
          <div className="bg-[#FAF6F0] border-2 border-[#4A2E1B] rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-lg font-bold">✕</button>
            <div className="mb-6">
              <h3 className="text-xl font-serif font-black text-[#4A2E1B] tracking-tight">Add New Inventory Item</h3>
            </div>
            <form onSubmit={handleSaveItem} className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Item Name</label>
                <input required type="text" placeholder="Enter item name" value={itemName} onChange={(e) => setItemName(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Category</label>
                <select required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]">
                  <option value="">Select category</option>
                  <option value="Beverages">Beverages</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Food">Food</option>
                  <option value="Meat">Meat</option>
                  <option value="Vegetables">Vegetables</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-black text-[#4A2E1B]">Initial Stock Qty.</label>
                  <input required type="number" min="0" placeholder="e.g. 50" value={currentStock} onChange={(e) => setCurrentStock(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-black text-[#4A2E1B]">Unit Type</label>
                  <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl text-sm font-bold text-[#4A2E1B] focus:outline-none focus:border-[#4A2E1B]">
                    <option value="Kg">Kg</option>
                    <option value="Dozens">Dozens</option>
                    <option value="Pieces">Pieces</option>
                    <option value="Heads">Heads</option>
                    <option value="Liters">Liters</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Critical Level Threshold</label>
                <input required type="number" min="0" placeholder="e.g. 10" value={reorderLevel} onChange={(e) => setReorderLevel(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Initial Status</label>
                <select value={itemStatus} onChange={(e) => setItemStatus(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]">
                  <option value="Good">Good</option>
                  <option value="Low">Low</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Supplier</label>
                <input required type="text" placeholder="Enter supplier name" value={supplier} onChange={(e) => setSupplier(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]" />
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-[#8B7355]/20">
                <button type="button" onClick={() => { setIsModalOpen(false); resetForm(); }} className="px-5 py-2 border-2 border-transparent hover:bg-[#F5E6D3] rounded-xl font-black text-xs uppercase text-[#4A2E1B]">Cancel</button>
                <button type="submit" disabled={isSubmitting} className={`px-5 py-2 text-white rounded-xl font-black text-xs uppercase shadow-md transition-all ${isSubmitting ? 'bg-gray-400 cursor-not-allowed scale-95' : 'bg-[#4A2E1B] hover:bg-[#5C3A21] active:scale-95'}`}>Add Item</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {isRestockModalOpen && createPortal(
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-fade-in">
          <div className="bg-[#FAF6F0] border-2 border-[#4A2E1B] rounded-2xl w-full max-w-sm p-6 shadow-2xl relative">
            <button onClick={() => { setIsRestockModalOpen(false); setRestockAmount(''); setRestockCritical(''); }} className="absolute top-4 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-lg font-bold">✕</button>
            <div className="mb-4">
              <h3 className="text-base font-serif font-black text-[#4A2E1B] tracking-tight">Restock Supply Inventory</h3>
              <p className="text-[11px] text-[#8B7355] font-bold mt-0.5">Selected Item: <span className="text-[#8B5A2B] underline font-black">{itemName}</span></p>
            </div>
            <form onSubmit={handleRestockSubmit} className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">New Stock Quantity</label>
                <div className="flex items-center gap-2">
                  <input required type="number" min="0" placeholder="e.g. 100" value={restockAmount} onChange={(e) => setRestockAmount(e.target.value)} className="flex-1 p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl text-sm font-black focus:outline-none focus:border-[#4A2E1B] text-[#4A2E1B]" />
                  <select value={targetItemUnit} onChange={(e) => setTargetItemUnit(e.target.value)} className="p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl text-xs font-black uppercase text-[#4A2E1B] focus:outline-none focus:border-[#4A2E1B]">
                    <option value="Kg">Kg</option>
                    <option value="Dozens">Dozens</option>
                    <option value="Pieces">Pieces</option>
                    <option value="Heads">Heads</option>
                    <option value="Liters">Liters</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Adjust Critical Threshold</label>
                <div className="flex items-center gap-2">
                  <input required type="number" min="0" placeholder="e.g. 15" value={restockCritical} onChange={(e) => setRestockCritical(e.target.value)} className="flex-1 p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl text-sm font-black focus:outline-none focus:border-[#4A2E1B] text-[#4A2E1B]" />
                  <span className="bg-[#F5E6D3]/40 border-2 border-[#8B7355]/40 px-4 py-2.5 rounded-xl text-xs font-black uppercase text-[#8B7355] min-w-[85px] text-center">
                    {targetItemUnit}
                  </span>
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-3 border-t border-[#8B7355]/20">
                <button type="button" onClick={() => { setIsRestockModalOpen(false); setRestockAmount(''); setRestockCritical(''); }} className="px-4 py-2 rounded-xl font-black text-xs uppercase text-[#8B7355] hover:bg-[#F5E6D3]">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-[#8B5A2B] text-white rounded-xl font-black text-xs uppercase shadow-md hover:bg-[#724922] transition-all active:scale-95 disabled:bg-gray-400">Apply Stock</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {isEditModalOpen && createPortal(
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-[9999]">
          <div className="bg-[#FAF6F0] border-2 border-[#4A2E1B] rounded-2xl w-full max-w-lg p-6 shadow-2xl relative animate-fade-in">
            <button onClick={() => { setIsEditModalOpen(false); resetForm(); }} className="absolute top-4 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-lg font-bold">✕</button>
            <div className="mb-6">
              <h3 className="text-xl font-serif font-black text-[#4A2E1B] tracking-tight">Edit Inventory Item</h3>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Item Name</label>
                <input required type="text" value={itemName} onChange={(e) => setItemName(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Category</label>
                <select required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold bg-white text-[#4A2E1B]">
                  <option value="Beverages">Beverages</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Food">Food</option>
                  <option value="Meat">Meat</option>
                  <option value="Vegetables">Vegetables</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-black text-[#4A2E1B]">Current Stock</label>
                  <input required type="number" min="0" value={currentStock} onChange={(e) => setCurrentStock(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-black text-[#4A2E1B]">Unit</label>
                  <input required type="text" value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Critical Level</label>
                <input required type="number" min="0" value={reorderLevel} onChange={(e) => setReorderLevel(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Status</label>
                <select value={itemStatus} onChange={(e) => setItemStatus(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl text-sm font-bold bg-white text-[#4A2E1B]">
                  <option value="Good">Good</option>
                  <option value="Low">Low</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-black text-[#4A2E1B]">Supplier</label>
                <input required type="text" value={supplier} onChange={(e) => setSupplier(e.target.value)} className="w-full p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] text-sm font-bold text-[#4A2E1B]" />
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-[#8B7355]/20">
                <button type="button" onClick={() => { setIsEditModalOpen(false); resetForm(); }} className="px-5 py-2 border-2 border-transparent hover:bg-[#F5E6D3] rounded-xl font-black text-xs uppercase text-[#4A2E1B]">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-[#8B5A2B] text-white rounded-xl font-black text-xs uppercase shadow-md hover:bg-[#724922]">Save Changes</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {isDeleteModalOpen && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] animate-fade-in">
          <div className="bg-[#FAF6F0] border-4 border-[#4A2E1B] rounded-3xl w-full max-w-md p-6 shadow-[10px_10px_0px_0px_rgba(74,46,27,1)] text-center relative">
            <button onClick={() => { setIsDeleteModalOpen(false); setTargetDeleteId(null); }} className="absolute top-4 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-sm font-black">✕</button>
            
            <div className="mb-6 mt-2">
              <span className="text-4xl">⚠️</span>
              <h3 className="text-xl font-serif font-black text-[#4A2E1B] uppercase tracking-tight mt-2">Delete Confirmation</h3>
              <p className="text-xs text-[#8B7355] font-bold mt-2 leading-relaxed">
                Are you sure you want to permanently delete <span className="text-red-600 underline font-black">{itemName}</span> from the cafe inventory system? This action cannot be undone.
              </p>
            </div>

            <div className="flex gap-3 text-xs uppercase font-black">
              <button 
                type="button" 
                onClick={() => { setIsDeleteModalOpen(false); setTargetDeleteId(null); }} 
                className="flex-1 py-3 bg-white border-2 border-[#4A2E1B] hover:bg-gray-100 rounded-xl text-[#4A2E1B] transition-transform active:scale-95 font-black"
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={handleConfirmDeleteExecute} 
                className="flex-1 py-3 bg-red-700 text-white border-2 border-red-950 hover:bg-red-800 rounded-xl shadow-[4px_4px_0px_0px_rgba(74,46,27,1)] transition-transform active:scale-95 font-black"
              >
                Delete
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}

      {isToastOpen && createPortal(
        <div className="fixed bottom-6 right-6 bg-[#4A2E1B] border-2 border-[#8B7355] text-white px-5 py-3.5 rounded-xl flex items-center justify-between gap-6 z-[999999] max-w-sm select-none animate-fade-in shadow-2xl">
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wide">
            <span className="text-sm">✅</span>
            <span className="font-mono text-[11px] font-black uppercase tracking-wider">{toastMessage}</span>
          </div>
          <button 
            onClick={() => setIsToastOpen(false)} 
            className="text-[#F5E6D3] hover:text-white font-black text-xs px-2 py-1 bg-[#2C1A0E] rounded-md transition-colors"
          >
            ✕
          </button>
        </div>,
        document.body
      )}

    </div>
  );
}

export default Inventory;