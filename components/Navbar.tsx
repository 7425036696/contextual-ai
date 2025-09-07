'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Menu, User as UserIcon, LogOut, LayoutDashboard } from 'lucide-react';
import { auth } from '@/firebase/config'; // Adjust the import path as needed
import { onAuthStateChanged, signOut, User } from 'firebase/auth';

const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [scrolled, setScrolled] = useState<boolean>(false);
  
  // Create two separate refs
  const desktopProfileMenuRef = useRef<HTMLDivElement>(null);
  const mobileProfileMenuRef = useRef<HTMLDivElement>(null);

  // Listen for authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle clicks outside both menus
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isOutsideDesktop = desktopProfileMenuRef.current && !desktopProfileMenuRef.current.contains(event.target as Node);
      const isOutsideMobile = mobileProfileMenuRef.current && !mobileProfileMenuRef.current.contains(event.target as Node);

      if (isOutsideDesktop) {
        if (isOutsideMobile || !mobileProfileMenuRef.current) {
          setIsProfileMenuOpen(false);
        }
      } else if (isOutsideMobile) {
        if (isOutsideDesktop || !desktopProfileMenuRef.current) {
          setIsProfileMenuOpen(false);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleNavigation = (path: string) => {
    window.location.href = path;
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsProfileMenuOpen(false);
      window.location.href = '/';
    } catch (error) {
      console.error('Error signing out: ', error);
    }
  };

  return (
    <>
      {/* Backdrop blur overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-slate-950/95 backdrop-blur-xl border-slate-700/50 shadow-lg shadow-slate-900/10' 
          : 'bg-slate-900/80 backdrop-blur-lg border-slate-800'
      } border-b`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo with enhanced styling */}
            <div
              className="flex items-center space-x-3 cursor-pointer group"
              onClick={() => handleNavigation('/')}
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 shadow-lg shadow-blue-500/25">
                  <img 
                    src="/logo.png" 
                    alt="Logo" 
                    className="w-6 h-6 rounded-md filter brightness-110" 
                  />
                </div>
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl blur-lg opacity-0 group-hover:opacity-30 transition-opacity duration-300 -z-10" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-xl bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent group-hover:from-blue-200 group-hover:to-purple-200 transition-all duration-300">
                  Contextual AI
                </span>
                <div className="h-0.5 bg-gradient-to-r from-blue-500 to-purple-600 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
              </div>
            </div>

            {/* Desktop Menu with enhanced styling */}
            <div className="hidden md:flex items-center space-x-6">
              {currentUser ? (
                <div className="relative" ref={desktopProfileMenuRef}>
                  <button 
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    className="focus:outline-none group relative"
                  >
                    <div className="relative">
                      {currentUser.photoURL ? (
                        <img 
                          src={currentUser.photoURL} 
                          alt="User Profile" 
                          className="w-10 h-10 rounded-full border-2 border-slate-600 group-hover:border-blue-400 transition-all duration-300 group-hover:scale-110" 
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center border-2 border-slate-600 group-hover:border-blue-400 transition-all duration-300 group-hover:scale-110 shadow-lg">
                          <UserIcon className="w-5 h-5 text-slate-300 group-hover:text-blue-400 transition-colors duration-300" />
                        </div>
                      )}
                      {/* Online indicator */}
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full shadow-sm" />
                      {/* Hover glow */}
                      <div className="absolute inset-0 rounded-full bg-blue-500/20 scale-0 group-hover:scale-110 transition-transform duration-300 blur-md" />
                    </div>
                  </button>
                  
                  {/* Enhanced dropdown menu */}
                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-3 w-56 bg-slate-800/95 backdrop-blur-xl border border-slate-700/60 rounded-xl shadow-2xl py-2 z-50 animate-in slide-in-from-top-2 duration-200">
                      {/* User info header */}
                      <div className="px-4 py-3 border-b border-slate-700/50">
                        <p className="text-sm font-medium text-white">{currentUser.displayName || 'User'}</p>
                        <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                      </div>
                      
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full text-left px-4 py-3 text-sm text-slate-300 hover:bg-slate-700/60 hover:text-red-400 transition-all duration-200 group"
                      >
                        <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => handleNavigation('/login')}
                    className="relative px-6 py-2.5 text-slate-300 hover:text-white font-medium transition-all duration-300 rounded-lg hover:bg-slate-800/60 group overflow-hidden"
                  >
                    <span className="relative z-10">Login</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-700/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  </button>
                  
                  <button
                    onClick={() => handleNavigation('/signup')}
                    className="relative px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-500 hover:to-purple-500 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 group overflow-hidden"
                  >
                    <span className="relative z-10">Sign Up</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button with enhanced styling */}
            <div className="md:hidden flex items-center">
              {currentUser ? (
                <div className="relative" ref={mobileProfileMenuRef}>
                  <button 
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    className="focus:outline-none group"
                  >
                    <div className="relative">
                      {currentUser.photoURL ? (
                        <img 
                          src={currentUser.photoURL} 
                          alt="User Profile" 
                          className="w-10 h-10 rounded-full border-2 border-slate-600 group-hover:border-blue-400 transition-all duration-300" 
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center border-2 border-slate-600 group-hover:border-blue-400 transition-all duration-300">
                          <UserIcon className="w-5 h-5 text-slate-400" />
                        </div>
                      )}
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full" />
                    </div>
                  </button>
                  
                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-3 w-56 bg-slate-800/95 backdrop-blur-xl border border-slate-700/60 rounded-xl shadow-2xl py-2 z-50 animate-in slide-in-from-top-2 duration-200">
                      <div className="px-4 py-3 border-b border-slate-700/50">
                        <p className="text-sm font-medium text-white">{currentUser.displayName || 'User'}</p>
                        <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                      </div>
                      
                      <button 
                        onClick={handleLogout} 
                        className="flex items-center gap-3 w-full text-left px-4 py-3 text-sm text-slate-300 hover:bg-slate-700/60 hover:text-red-400 transition-all duration-200 group"
                      >
                        <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="relative p-2 text-slate-300 hover:text-white focus:outline-none group"
                  aria-label="Toggle menu"
                >
                  <div className="relative w-6 h-6 flex items-center justify-center">
                    <div className={`absolute transition-all duration-300 ${isMobileMenuOpen ? 'rotate-180 scale-0' : 'rotate-0 scale-100'}`}>
                      <Menu className="h-6 w-6" />
                    </div>
                    <div className={`absolute transition-all duration-300 ${isMobileMenuOpen ? 'rotate-0 scale-100' : 'rotate-180 scale-0'}`}>
                      <X className="h-6 w-6" />
                    </div>
                  </div>
                  {/* Button background */}
                  <div className="absolute inset-0 bg-slate-700/50 rounded-lg scale-0 group-hover:scale-100 transition-transform duration-200 -z-10" />
                </button>
              )}
            </div>
          </div>

          {/* Enhanced Mobile Menu */}
          <div className={`md:hidden transition-all duration-300 overflow-hidden ${
            isMobileMenuOpen && !currentUser 
              ? 'max-h-96 opacity-100' 
              : 'max-h-0 opacity-0'
          }`}>
            <div className="pt-4 pb-6 space-y-3 border-t border-slate-700/50 mt-4">
              <button
                onClick={() => handleNavigation('/login')}
                className="block w-full text-left px-6 py-4 text-base text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-xl transition-all duration-300 group"
              >
                <span className="flex items-center">
                  Login
                  <div className="ml-auto w-0 group-hover:w-2 h-2 bg-blue-500 rounded-full transition-all duration-300" />
                </span>
              </button>
              
              <button
                onClick={() => handleNavigation('/signup')}
                className="block w-full text-left px-6 py-4 text-base font-semibold bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-500 hover:to-purple-500 transition-all duration-300 shadow-lg shadow-blue-500/25 transform hover:scale-[1.02]"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;