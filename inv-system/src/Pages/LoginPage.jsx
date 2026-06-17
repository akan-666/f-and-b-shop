import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom'; 
import axios from 'axios'; 
import useAuthStore from '../store/useAuthStore'; 

function LoginPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ type: 'warning', title: '', message: '', action: null });

  useEffect(() => {
    document.title = 'F&B SHOP | LOGIN';
  }, []);

  const handleSignUpTrigger = () => {
    setIsRoleModalOpen(true);
  };

  const handleRoleSelection = (role) => {
    setSelectedRole(role);       
    setIsRoleModalOpen(false);   
    setIsRegisterMode(true);     
  };

  const triggerCustomAlert = (type, title, message, action = null) => {
    setAlertConfig({ type, title, message, action });
    setIsAlertModalOpen(true);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password || !confirmPassword || !fullName) {
      triggerCustomAlert('warning', 'Missing Fields', 'Please fill in all the text fields to register your account.');
      return;
    }

    if (password.length < 8) {
      triggerCustomAlert('warning', 'Weak Password', 'Your password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      triggerCustomAlert('warning', 'Password Mismatch', 'Passwords do not match. Please check your inputs.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        fullName,
        username,
        password,
        role: selectedRole
      });

      if (response.status === 201) {
        triggerCustomAlert(
          'success', 
          'Success!', 
          `Account successfully created for "${username}" as ${selectedRole}. You can now sign in.`,
          () => {
            setIsRegisterMode(false);
            resetForm();
          }
        );
      }
    } catch (error) {
      if (error.response && error.response.status === 409) {
        triggerCustomAlert('error', 'Username Taken', 'This username is already registered in the system.');
      } else {
        triggerCustomAlert('error', 'Server Error', 'Could not connect to the server.');
      }
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      triggerCustomAlert('warning', 'Missing Input', 'Please enter both your username and password to log in.');
      return;
    }
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', { username, password });

      if (response.status === 200) {
        setTimeout(() => {
          useAuthStore.getState().login(response.data);
          setIsLoading(false);
          window.location.href = '/f-and-b-shop/'; 
        }, 1000);
      }
    } catch (error) {
      setIsLoading(false); 
      if (error.response) {
        const serverErrorMessage = error.response.data.error || 'Wrong username or password. Please try again.';
        triggerCustomAlert('error', 'Login Failed', serverErrorMessage);
      } else {
        triggerCustomAlert('error', 'Connection Error', 'Cannot connect to the backend database server.');
      }
    }
  };

  const resetForm = () => {
    setUsername(''); setPassword(''); setConfirmPassword(''); setFullName('');
    setShowPassword(false); setShowConfirmPassword(false);
  };

  const handleCancelRegister = () => {
    setIsRegisterMode(false); setSelectedRole(''); resetForm();
  };

  const handleAlertCloseClick = () => {
    setIsAlertModalOpen(false);
    if (alertConfig.action) {
      alertConfig.action();
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-[#2C1A0E]">
      
      {isLoading && (
        <div className="fixed inset-0 bg-[#2C1A0E]/95 backdrop-blur-md flex flex-col items-center justify-center z-50 select-none animate-fade-in">
          <div className="w-16 h-16 border-8 border-t-[#8B5A2B] border-r-[#1F1108] border-b-[#1F1108] border-l-[#1F1108] rounded-full animate-spin shadow-2xl"></div>
          <h2 className="text-white font-serif font-black text-sm uppercase tracking-widest mt-6 animate-pulse">
            Verifying Credentials
          </h2>
          <p className="text-[#8B7355] font-bold text-[10px] uppercase tracking-wider mt-1">
            Connecting to cafe database...
          </p>
        </div>
      )}

      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#8B5A2B]/20 blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#4A2E1B]/30 blur-[150px]"></div>
      
      <div className="relative z-10 w-full max-w-md p-6">
        <div className="bg-[#FAF6F0] border-4 border-[#4A2E1B] rounded-3xl p-8 shadow-[12px_12px_0px_0px_rgba(74,46,27,1)]">
          
          <div className="text-center mb-8">
            <h1 className="text-4xl font-serif font-black tracking-tighter text-[#4A2E1B] uppercase">
              F&B Shop
            </h1>
            <div className="h-1.5 w-16 bg-[#8B5A2B] mx-auto mt-2 rounded-full"></div>
            
            <p className="text-[10px] font-black text-[#8B7355] mt-4 uppercase tracking-widest">
              {isRegisterMode ? `Register as ${selectedRole}` : 'Inventory Management System'}
            </p>
          </div>

          <form onSubmit={isRegisterMode ? handleRegisterSubmit : handleLoginSubmit} className="space-y-4">
            {isRegisterMode && (
              <div className="space-y-1 text-left animate-fade-in">
                <label className="text-[10px] font-black uppercase text-[#4A2E1B] ml-1">Full Name</label>
                <input required type="text" placeholder="John Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full p-3.5 bg-white border-2 border-[#4A2E1B] rounded-xl focus:outline-none focus:border-[#8B5A2B] font-bold text-sm text-[#4A2E1B]" />
              </div>
            )}

            <div className="space-y-1 text-left">
              <label className="text-[10px] font-black uppercase text-[#4A2E1B] ml-1">Username</label>
              <input required type="text" placeholder="Enter username" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full p-3.5 bg-white border-2 border-[#4A2E1B] rounded-xl focus:outline-none focus:border-[#8B5A2B] font-bold text-sm text-[#4A2E1B]" />
            </div>

            <div className="space-y-1 text-left relative">
              <label className="text-[10px] font-black uppercase text-[#4A2E1B] ml-1">Password</label>
              <div className="relative w-full">
                <input required type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3.5 bg-white border-2 border-[#4A2E1B] rounded-xl focus:outline-none focus:border-[#8B5A2B] font-bold text-sm text-[#4A2E1B] pr-10 font-mono" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm select-none hover:scale-110 transition-transform">
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
              {isRegisterMode && (
                <p className="text-[9px] text-[#8B7355] font-bold mt-1 ml-1 leading-tight">Password must be at least 8 characters long.</p>
              )}
            </div>

            {isRegisterMode && (
              <div className="space-y-1 text-left animate-fade-in relative">
                <label className="text-[10px] font-black uppercase text-[#4A2E1B] ml-1">Confirm Password</label>
                <div className="relative w-full">
                  <input required type={showConfirmPassword ? "text" : "password"} placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full p-3.5 bg-white border-2 border-[#4A2E1B] rounded-xl focus:outline-none focus:border-[#8B5A2B] font-bold text-sm text-[#4A2E1B] pr-10 font-mono" />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm select-none">
                    {showConfirmPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
            )}

            <button type="submit" className="w-full py-4 mt-2 bg-[#4A2E1B] text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(139,115,85,1)] hover:translate-y-[-2px] active:translate-y-[2px] transition-all">
              {isRegisterMode ? 'Register Account' : 'Sign In'}
            </button>
          </form>

          <div className="text-center mt-6">
            <p className="text-xs font-bold text-[#8B7355]">
              {isRegisterMode ? (
                <>
                  Want to go back?{' '}
                  <button type="button" onClick={handleCancelRegister} className="text-red-600 font-black hover:underline focus:outline-none ml-1 uppercase text-[11px] tracking-wide">Cancel</button>
                </>
              ) : (
                <>
                  Don't have an account?{' '}
                  <button type="button" onClick={handleSignUpTrigger} className="text-[#8B5A2B] font-black hover:underline focus:outline-none ml-1 uppercase text-[11px] tracking-wide">Sign Up</button>
                </>
              )}
            </p>
          </div>

          <p className="text-[9px] text-center text-[#8B7355] mt-8 font-bold uppercase tracking-wider">© 2026 F&B Shop</p>
        </div>
      </div>

      {isRoleModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none animate-fade-in">
          <div className="bg-[#FAF6F0] border-4 border-[#4A2E1B] rounded-3xl w-full max-w-sm p-6 shadow-[8px_8px_0px_0px_rgba(74,46,27,1)] text-center relative">
            <button onClick={() => setIsRoleModalOpen(false)} className="absolute top-4 right-4 text-[#8B7355] hover:text-[#4A2E1B] text-sm font-black">✕</button>
            <div className="mb-6 mt-2">
              <span className="text-3xl">🔑</span>
              <h3 className="text-lg font-serif font-black text-[#4A2E1B] uppercase tracking-tight mt-2">Account Type</h3>
              <p className="text-xs text-[#8B7355] font-bold mt-1">Please select your role for this account:</p>
            </div>
            <div className="flex flex-col gap-3">
              <button type="button" onClick={() => handleRoleSelection('Staff')} className="w-full py-3 bg-white border-2 border-[#4A2E1B] hover:bg-[#F5E6D3] rounded-xl font-black text-xs uppercase tracking-wider text-[#4A2E1B] active:scale-95 transition-transform flex items-center justify-between px-4">
                <span>☕ Cafe Staff / Cashier</span>
                <span>→</span>
              </button>
              <button type="button" onClick={() => handleRoleSelection('Owner')} className="w-full py-3 bg-[#4A2E1B] text-white border-2 border-[#4A2E1B] hover:bg-[#5C3A21] rounded-xl font-black text-xs uppercase tracking-wider active:scale-95 transition-transform shadow-[4px_4px_0px_0px_rgba(139,115,85,1)] flex items-center justify-between px-4">
                <span>👑 Shop Owner / Admin</span>
                <span>👑</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isAlertModalOpen && createPortal(
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-[99999] animate-fade-in select-none">
          <div className={`bg-[#FAF6F0] border-4 rounded-3xl w-full max-w-sm p-6 text-center relative transition-all ${
            alertConfig.type === 'success' ? 'border-emerald-700 shadow-[10px_10px_0px_0px_rgba(4,120,87,1)]' :
            alertConfig.type === 'error' ? 'border-rose-700 shadow-[10px_10px_0px_0px_rgba(185,28,28,1)]' :
            'border-amber-600 shadow-[10px_10px_0px_0px_rgba(217,119,6,1)]'
          }`}>
            
            <div className="mb-5 mt-2">
              {}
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
                onClick={handleAlertCloseClick} 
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

export default LoginPage;