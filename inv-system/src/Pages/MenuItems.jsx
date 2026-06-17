import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom'; 
import useAuthStore from '../store/useAuthStore';

function MenuItems() {
  const role = useAuthStore((state) => state.role);
  const isOwner = role?.toUpperCase() === 'OWNER';

  const [menuList, setMenuList] = useState(() => {
    const savedMenu = localStorage.getItem('fb_menu_list');
    if (savedMenu) {
      return JSON.parse(savedMenu);
    }
    return [
      { id: 1, name: 'Espresso Blend', type: 'Drinks', price: 120.00, stocks: 24, sold: 1, status: 'Available' },
      { id: 2, name: 'Creamy Latte', type: 'Drinks', price: 140.00, stocks: 18, sold: 0, status: 'Available' },
      { id: 3, name: 'Classic Burger', type: 'Food', price: 160.00, stocks: 0, sold: 5, status: 'Out of Stock' },
      { id: 4, name: 'Fries Bucket', type: 'Snacks', price: 90.00, stocks: 12, sold: 3, status: 'Available' },
    ];
  });

  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('Drinks');
  const [newPrice, setNewPrice] = useState('');
  const [newStocks, setNewStocks] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStocks, setEditStocks] = useState('');

  const [isServeModalOpen, setIsServeModalOpen] = useState(false);
  const [targetServeItem, setTargetServeItem] = useState(null);

  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [targetRestockItem, setTargetRestockItem] = useState(null);
  const [manualRestockAmount, setManualRestockAmount] = useState(''); 

  const [isForceOutModalOpen, setIsForceOutModalOpen] = useState(false);
  const [targetForceOutItem, setTargetForceOutItem] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [targetDeleteItem, setTargetDeleteItem] = useState(null);

  const [isToastOpen, setIsToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    localStorage.setItem('fb_menu_list', JSON.stringify(menuList));
  }, [menuList]);

  const triggerMiniToast = (message) => {
    setToastMessage(message);
    setIsToastOpen(true);
    
    setTimeout(() => {
      setIsToastOpen(false);
    }, 3000);
  };

  const handleAddItemSubmit = (e) => {
    e.preventDefault();

    if (!newName || newPrice === '' || newStocks === '') {
      alert('Please fill in all fields to add a new item.');
      return;
    }

    const stockCount = parseInt(newStocks) || 0;
    const itemPrice = parseFloat(newPrice) || 0;

    const newItemPayload = {
      id: Date.now(),
      name: newName,
      type: newType,
      price: itemPrice,
      stocks: stockCount,
      sold: 0,
      status: stockCount === 0 ? 'Out of Stock' : 'Available'
    };

    setMenuList(prevList => [newItemPayload, ...prevList]);

    setNewName('');
    setNewPrice('');
    setNewStocks('');
    setNewType('Drinks');
    
    triggerMiniToast('Item added successfully!');
  };

  const triggerServeConfirmation = (item) => {
    if (item.stocks <= 0) {
      alert('This item is out of stock.');
      return;
    }
    setTargetServeItem(item);
    setIsServeModalOpen(true);
  };

  const handleConfirmServeExecute = () => {
    if (!targetServeItem) return;

    setMenuList(prevList => 
      prevList.map(item => {
        if (item.id === targetServeItem.id) {
          const updatedStocks = item.stocks - 1;
          const updatedSold = (item.sold || 0) + 1;
          return {
            ...item,
            stocks: updatedStocks,
            sold: updatedSold,
            status: updatedStocks === 0 ? 'Out of Stock' : 'Available'
          };
        }
        return item;
      })
    );

    setIsServeModalOpen(false);
    setTargetServeItem(null);
    
    triggerMiniToast('Order served successfully!');
  };

  const triggerManualRestockModal = (item) => {
    setTargetRestockItem(item);
    setManualRestockAmount(''); 
    setIsRestockModalOpen(true);
  };

  const handleConfirmRestockExecute = (e) => {
    e.preventDefault();
    if (!targetRestockItem) return;

    const inputAmount = parseInt(manualRestockAmount, 10);
    if (isNaN(inputAmount) || inputAmount <= 0) {
      alert('Please enter a valid number.');
      return;
    }

    setMenuList(prevList =>
      prevList.map(item => {
        if (item.id === targetRestockItem.id) {
          const updatedStocks = item.stocks + inputAmount;
          return {
            ...item,
            stocks: updatedStocks,
            status: 'Available'
          };
        }
        return item;
      })
    );

    setIsRestockModalOpen(false);
    setTargetRestockItem(null);
    setManualRestockAmount('');
    
    triggerMiniToast('Stocks updated successfully!');
  };

  const triggerForceOutModal = (item) => {
    setTargetForceOutItem(item);
    setIsForceOutModalOpen(true);
  };

  const handleConfirmForceOutExecute = () => {
    if (!targetForceOutItem) return;

    setMenuList(prevList =>
      prevList.map(item => {
        if (item.id === targetForceOutItem.id) {
          return {
            ...item,
            stocks: 0,
            status: 'Out of Stock'
          };
        }
        return item;
      })
    );

    setIsForceOutModalOpen(false);
    setTargetForceOutItem(null);
    
    triggerMiniToast('Status updated successfully!');
  };

  const handleUndoItem = (id) => {
    setMenuList(prevList =>
      prevList.map(item => {
        if (item.id === id) {
          if (!item.sold || item.sold <= 0) {
            alert('No sales found for this item yet.');
            return item;
          }
          const restoredStocks = item.stocks + 1;
          const restoredSold = item.sold - 1;
          return {
            ...item,
            stocks: restoredStocks,
            sold: restoredSold,
            status: restoredStocks > 0 ? 'Available' : 'Out of Stock'
          };
        }
        return item;
      })
    );
    
    triggerMiniToast('Action undone successfully!');
  };

  const triggerDeleteModal = (item) => {
    setTargetDeleteItem(item);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDeleteExecute = () => {
    if (!targetDeleteItem) return;
    setMenuList(prevList => prevList.filter(item => item.id !== targetDeleteItem.id));
    setIsDeleteModalOpen(false);
    setTargetDeleteItem(null);
    
    triggerMiniToast('Item deleted successfully!');
  };

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditPrice(item.price);
    setEditStocks(item.stocks);
  };

  const handleSaveUpdate = (id) => {
    if (!editName || editPrice === '' || editStocks === '') {
      alert('Please fill in all fields before saving.');
      return;
    }

    setMenuList(prevList =>
      prevList.map(item => {
        if (item.id === id) {
          const newStockCount = parseInt(editStocks) || 0;
          return {
            ...item,
            name: editName,
            price: parseFloat(editPrice) || 0,
            stocks: newStockCount,
            sold: item.sold || 0, 
            status: newStockCount === 0 ? 'Out of Stock' : 'Available'
          };
        }
        return item;
      })
    );

    setEditingId(null);
    
    triggerMiniToast('Item updated successfully!');
  };

  return (
    <div className="space-y-6 text-left animate-fade-in pb-12 relative">
      
      <div className="border-b-2 border-[#8B5A2B]/20 pb-4">
        <h2 className="text-2xl font-serif font-black text-[#4A2E1B] uppercase tracking-wide">
          📋 Café Menu List
        </h2>
        <p className="text-xs text-[#8B7355] font-bold">Manage available café items, track current stock units, and configure pricing entries.</p>
      </div>

      {isOwner && (
        <div className="bg-[#FAF6F0] border-2 border-[#4A2E1B] p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(74,46,27,1)]">
          <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#4A2E1B] border-b border-[#8B5A2B]/20 pb-2 mb-4">
            ➕ Add New Menu Item
          </h3>
          <form onSubmit={handleAddItemSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end text-xs font-bold text-[#4A2E1B]">
            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="text-[10px] uppercase text-[#8B7355]">Item Name</label>
              <input required type="text" placeholder="e.g. Iced White Mocha" value={newName} onChange={(e) => setNewName(e.target.value)} className="p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B]" />
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase text-[#8B7355]">Category</label>
              <select value={newType} onChange={(e) => setNewType(e.target.value)} className="p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B]">
                <option value="Drinks">Drinks</option>
                <option value="Food">Food</option>
                <option value="Snacks">Snacks</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase text-[#8B7355]">Price (₱)</label>
              <input required type="number" placeholder="150" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} className="p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] font-mono" />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase text-[#8B7355]">Initial Stocks</label>
              <input required type="number" placeholder="20" value={newStocks} onChange={(e) => setNewStocks(e.target.value)} className="p-2.5 bg-white border-2 border-[#8B7355]/40 rounded-xl focus:outline-none focus:border-[#4A2E1B] font-mono" />
            </div>

            <div className="md:col-span-5 flex justify-end pt-2">
              <button type="submit" className="px-6 py-2.5 bg-[#4A2E1B] hover:bg-[#5C3A21] text-white font-black uppercase text-[10px] tracking-wider rounded-xl transition-all shadow-md active:scale-95">
                Save Item to Menu
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {menuList.map((item) => {
          const isCurrentEditing = editingId === item.id;

          return (
            <div key={item.id} className="bg-[#FAF6F0] border-2 border-[#8B7355] p-4 rounded-xl shadow-[4px_4px_0px_0px_rgba(139,115,85,1)] flex flex-col justify-between min-h-[250px]">
              
              {isCurrentEditing ? (
                <div className="space-y-2 text-xs font-bold text-[#4A2E1B]">
                  <div>
                    <label className="text-[9px] uppercase text-[#8B7355]">Item Name</label>
                    <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full p-1.5 bg-white border border-[#8B7355]/40 rounded focus:outline-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] uppercase text-[#8B7355]">Price (₱)</label>
                      <input type="number" value={editPrice} onChange={(e) => editPrice === 0 ? setEditPrice('') : setEditPrice(e.target.value)} className="w-full p-1.5 bg-white border border-[#8B7355]/40 rounded focus:outline-none font-mono" />
                    </div>
                    <div>
                      <label className="text-[9px] uppercase text-[#8B7355]">Stocks</label>
                      <input type="number" value={editStocks} onChange={(e) => editStocks === 0 ? setEditStocks('') : setEditStocks(e.target.value)} className="w-full p-1.5 bg-white border border-[#8B7355]/40 rounded focus:outline-none font-mono" />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2 text-[10px] uppercase font-black">
                    <button onClick={() => setEditingId(null)} className="flex-1 py-1 bg-gray-200 rounded border border-gray-400 text-gray-700 hover:bg-gray-300">Cancel</button>
                    <button onClick={() => handleSaveUpdate(item.id)} className="flex-1 py-1 bg-emerald-700 rounded border border-emerald-900 text-white hover:bg-emerald-800">Save</button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[9px] uppercase font-black tracking-wider text-[#8B7355] bg-[#F5E6D3] px-2 py-0.5 rounded border border-[#8B7355]/20">
                        {item.type}
                      </span>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                        item.status === 'Available' ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-start">
                      <h3 className="text-base font-serif font-black text-[#4A2E1B] truncate max-w-[120px]">{item.name}</h3>
                      
                      <button 
                        onClick={() => handleUndoItem(item.id)}
                        disabled={!item.sold || item.sold <= 0}
                        title="Undo Last Sale"
                        className={`text-[10px] px-1.5 py-0.5 rounded border font-black uppercase transition-all ${
                          !item.sold || item.sold <= 0
                            ? 'opacity-30 cursor-not-allowed text-gray-400 border-transparent'
                            : 'border-[#8B7355]/30 text-[#8B7355] hover:bg-[#F5E6D3] hover:text-red-700 active:scale-90'
                        }`}
                      >
                        ↩️ Undo
                      </button>
                    </div>
                    
                    <div className="mt-3 space-y-1 text-[11px] font-bold text-[#8B7355]">
                      <div className="flex justify-between">
                        <span>Current Stock:</span>
                        <span className={`font-mono text-xs font-black ${item.stocks === 0 ? 'text-red-600' : 'text-[#4A2E1B]'}`}>
                          {item.stocks} units
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-[#8B7355]/10 pt-1">
                        <span>Total Units Sold:</span>
                        <span className="font-mono text-xs font-black text-emerald-700">
                          {item.sold || 0} sold
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-dashed border-[#8B7355]/30 flex justify-between gap-2">
                      {isOwner ? (
                        <>
                          <button 
                            onClick={() => triggerManualRestockModal(item)} 
                            className="flex-1 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded text-[9px] font-black uppercase tracking-wider transition-all"
                          >
                            🔄 Restock
                          </button>
                          <button 
                            onClick={() => triggerForceOutModal(item)}
                            className="flex-1 py-1 bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-300 rounded text-[9px] font-black uppercase tracking-wider transition-all"
                          >
                            🚫 Force Out
                          </button>
                        </>
                      ) : (
                        <button 
                          onClick={() => triggerForceOutModal(item)}
                          className="w-full py-1 bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-300 rounded text-[9px] font-black uppercase tracking-wider transition-all"
                        >
                          🚫 Force Out of Stock
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-5 pt-2 border-t border-[#8B7355]/20 flex flex-col gap-3">
                    <div className="flex justify-between items-center w-full">
                      <span className="text-sm font-black text-[#4A2E1B]">₱{parseFloat(item.price).toFixed(2)}</span>
                      
                      {isOwner && (
                        <div className="flex gap-3 text-sm select-none">
                          <button className="hover:scale-125 transition-transform" onClick={() => startEditing(item)}>📝</button>
                          <button className="hover:scale-125 transition-transform" onClick={() => triggerDeleteModal(item)}>🗑️</button>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => triggerServeConfirmation(item)}
                      disabled={item.stocks === 0}
                      className={`w-full py-1.5 rounded-lg font-black text-[10px] uppercase tracking-wider transition-all border border-[#4A2E1B] ${
                        item.stocks === 0
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed border-gray-300'
                          : 'bg-[#8B5A2B] text-white hover:bg-[#4A2E1B] active:scale-95 shadow-[2px_2px_0px_0px_rgba(74,46,27,1)]'
                      }`}
                    >
                      {item.stocks === 0 ? '🚫 Out of Stock' : '☕ Serve Order'}
                    </button>
                  </div>
                </>
              )}

            </div>
          );
        })}
      </div>

      {isServeModalOpen && targetServeItem && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] animate-fade-in">
          <div className="bg-[#FAF6F0] border-4 border-[#4A2E1B] rounded-3xl w-full max-w-sm p-6 shadow-[10px_10px_0px_0px_rgba(74,46,27,1)] text-center relative">
            <button onClick={() => { setIsServeModalOpen(false); setTargetServeItem(null); }} className="absolute top-4 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-sm font-black">✕</button>
            <div className="mb-6 mt-2">
              <span className="text-4xl">☕</span>
              <h3 className="text-xl font-serif font-black text-[#4A2E1B] uppercase tracking-tight mt-2">Serve Item</h3>
              <p className="text-xs text-[#8B7355] font-bold mt-2 leading-relaxed">
                Are you sure you want to serve <span className="text-[#8B5A2B] underline font-black">{targetServeItem.name}</span>? This will deduct 1 unit from its stock count.
              </p>
            </div>
            <div className="flex gap-3 text-xs uppercase font-black">
              <button type="button" onClick={() => { setIsServeModalOpen(false); setTargetServeItem(null); }} className="flex-1 py-3 bg-white border-2 border-[#4A2E1B] hover:bg-gray-100 rounded-xl text-[#4A2E1B] transition-transform active:scale-95">Cancel</button>
              <button type="button" onClick={handleConfirmServeExecute} className="flex-1 py-3 bg-[#4A2E1B] text-white border-2 border-[#2C1A0E] hover:bg-[#5C3A21] rounded-xl shadow-[4px_4px_0px_0px_rgba(139,115,85,1)] transition-transform active:scale-95">Confirm</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {isRestockModalOpen && targetRestockItem && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] animate-fade-in">
          <div className="bg-[#FAF6F0] border-4 border-[#4A2E1B] rounded-3xl w-full max-w-sm p-6 shadow-[10px_10px_0px_0px_rgba(139,115,85,1)] text-center relative">
            <button onClick={() => { setIsRestockModalOpen(false); setTargetRestockItem(null); setManualRestockAmount(''); }} className="absolute top-4 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-sm font-black">✕</button>
            
            <form onSubmit={handleConfirmRestockExecute} className="mb-2 mt-2">
              <span className="text-4xl">📦</span>
              <h3 className="text-xl font-serif font-black text-[#8B5A2B] uppercase tracking-tight mt-2">Restock Item</h3>
              <p className="text-xs text-[#8B7355] font-bold mt-1 leading-relaxed">
                Enter how many units you want to add for <br />
                <span className="text-[#4A2E1B] underline font-black">{targetRestockItem.name}</span>:
              </p>
              
              <div className="mt-4 px-4">
                <input 
                  required
                  autoFocus
                  type="number" 
                  min="1"
                  placeholder="Enter quantity" 
                  value={manualRestockAmount}
                  onChange={(e) => setManualRestockAmount(e.target.value)}
                  className="w-full p-3 bg-white border-2 border-[#8B5A2B]/60 rounded-xl text-center font-mono text-sm font-black focus:outline-none focus:border-[#4A2E1B] text-[#4A2E1B]"
                />
              </div>

              <div className="flex gap-3 text-xs uppercase font-black mt-6">
                <button 
                  type="button" 
                  onClick={() => { setIsRestockModalOpen(false); setTargetRestockItem(null); setManualRestockAmount(''); }} 
                  className="flex-1 py-3 bg-white border-2 border-[#8B7355] hover:bg-gray-100 rounded-xl text-[#8B7355] transition-transform active:scale-95"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-3 bg-[#8B5A2B] text-white border-2 border-[#5C3A21] hover:bg-[#4A2E1B] rounded-xl shadow-[4px_4px_0px_0px_rgba(74,46,27,1)] transition-transform active:scale-95"
                >
                  Apply
                </button>
              </div>
            </form>

          </div>
        </div>,
        document.body
      )}

      {isForceOutModalOpen && targetForceOutItem && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] animate-fade-in">
          <div className="bg-[#FAF6F0] border-4 border-red-700 rounded-3xl w-full max-w-sm p-6 shadow-[10px_10px_0px_0px_rgba(185,28,28,1)] text-center relative">
            <button onClick={() => { setIsForceOutModalOpen(false); setTargetForceOutItem(null); }} className="absolute top-4 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-sm font-black">✕</button>
            <div className="mb-6 mt-2">
              <span className="text-4xl">🚫</span>
              <h3 className="text-xl font-serif font-black text-red-700 uppercase tracking-tight mt-2">Force Out of Stock</h3>
              <p className="text-xs text-[#8B7355] font-bold mt-2 leading-relaxed">
                Are you sure you want to change <span className="text-red-600 underline font-black">{targetForceOutItem.name}</span> status to Out of Stock? This will set the item stocks to 0 units.
              </p>
            </div>
            
            <div className="flex gap-3 text-xs uppercase font-black">
              <button 
                type="button" 
                onClick={() => { setIsForceOutModalOpen(false); setTargetForceOutItem(null); }} 
                className="flex-1 py-3 bg-white border-2 border-red-700 hover:bg-gray-100 rounded-xl text-red-700 transition-transform active:scale-95"
              >
                No
              </button>
              <button 
                type="button" 
                onClick={handleConfirmForceOutExecute} 
                className="flex-1 py-3 bg-red-700 text-white border-2 border-red-950 hover:bg-red-800 rounded-xl shadow-[4px_4px_0px_0px_rgba(185,28,28,1)] transition-transform active:scale-95"
              >
                Yes
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {isDeleteModalOpen && targetDeleteItem && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[99999] animate-fade-in select-none">
          <div className="bg-[#FAF6F0] border-4 border-red-700 rounded-3xl w-full max-w-sm p-6 shadow-[10px_10px_0px_0px_rgba(185,28,28,1)] text-center relative">
            <button onClick={() => { setIsDeleteModalOpen(false); setTargetDeleteItem(null); }} className="absolute top-4 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-sm font-black">✕</button>
            <div className="mb-6 mt-2">
              <span className="text-4xl">⚠️</span>
              <h3 className="text-xl font-serif font-black text-red-700 uppercase tracking-tight mt-2">Delete Item</h3>
              <p className="text-xs text-[#8B7355] font-bold mt-2 leading-relaxed">
                Are you sure you want to remove <span className="text-red-600 underline font-black">{targetDeleteItem.name}</span> from the menu list?
              </p>
            </div>
            <div className="flex gap-3 text-xs uppercase font-black">
              <button 
                type="button" 
                onClick={() => { setIsDeleteModalOpen(false); setTargetDeleteItem(null); }} 
                className="flex-1 py-3 bg-white border-2 border-red-700 hover:bg-gray-100 rounded-xl text-red-700 transition-transform active:scale-95"
              >
                No
              </button>
              <button 
                type="button" 
                onClick={handleConfirmDeleteExecute} 
                className="flex-1 py-3 bg-red-700 text-white border-2 border-red-950 hover:bg-red-800 rounded-xl shadow-[4px_4px_0px_0px_rgba(185,28,28,1)] transition-transform active:scale-95"
              >
                Yes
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

export default MenuItems;