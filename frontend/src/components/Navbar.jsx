import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faUser, faCog, faSignOutAlt, faHome, faBell } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../context/AuthContext';
import { useToastContext } from '../App';
import Avatar from './Avatar';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { success } = useToastContext();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = React.useState(false);
  const [searchFocused, setSearchFocused] = React.useState(false);

  const handleLogout = () => {
    logout();
    success('Logged out successfully');
    navigate('/login');
  };

  const username = user?.username || user?.name || 'User';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-md border-b border-gray-800 shadow-lg">
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <Link 
            to="/" 
            className="flex items-center gap-3 group no-underline"
          >
            <div className="relative">
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-gray-500 via-gray-600 to-gray-500 rounded-xl blur-md opacity-40 group-hover:opacity-60 transition-opacity duration-300" />
              
              {/* Main logo container */}
              <div className="relative bg-gradient-to-br from-gray-800 via-gray-700 to-gray-900 p-2.5 rounded-xl border border-gray-600/50 group-hover:border-gray-500 transition-all duration-300 shadow-lg group-hover:shadow-xl">
                {/* SVG Icon - Network/Connection Symbol */}
                <svg 
                  className="w-6 h-6 text-white group-hover:scale-110 transition-transform duration-300" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" 
                  />
                </svg>
              </div>
            </div>
            
            <div className="flex flex-col">
              <span className="text-xl font-bold bg-gradient-to-r from-white via-gray-100 to-gray-200 bg-clip-text text-transparent leading-tight tracking-tight group-hover:from-white group-hover:via-gray-50 group-hover:to-white transition-all duration-300">
                SocialApp
              </span>
              <span className="text-[10px] text-gray-400 font-semibold tracking-[0.15em] uppercase opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                Connect & Share
              </span>
            </div>
          </Link>
          
          {/* Center Search Bar */}
          <div className="hidden lg:flex flex-1 max-w-xl mx-8">
            <div className={`relative w-full group transition-all duration-300 ${searchFocused ? 'scale-105' : ''}`}>
              <div className="absolute inset-0 bg-gradient-to-r from-gray-800/50 to-gray-700/50 rounded-xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-center">
                <FontAwesomeIcon 
                  icon={faSearch} 
                  className="absolute left-4 text-gray-400 text-sm pointer-events-none"
                />
                <input
                  type="search"
                  placeholder="Search users, posts, or topics..."
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className="w-full pl-11 pr-4 py-2.5 bg-gray-800/80 border border-gray-700 rounded-xl text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-gray-600 focus:border-gray-600 transition-all backdrop-blur-sm"
                />
              </div>
            </div>
          </div>
          
          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {/* Mobile Search Icon */}
            <button
              className="lg:hidden p-2.5 rounded-lg bg-gray-800/80 border border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
              aria-label="Search"
            >
              <FontAwesomeIcon icon={faSearch} className="text-sm" />
            </button>

            {/* Notifications */}
            <button
              className="hidden md:flex relative p-2.5 rounded-lg bg-gray-800/80 border border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
              aria-label="Notifications"
            >
              <FontAwesomeIcon icon={faBell} className="text-sm" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-gray-900"></span>
            </button>
            
            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-gray-800/80 border border-gray-700 hover:bg-gray-700 hover:border-gray-600 transition-all group"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full blur opacity-0 group-hover:opacity-50 transition-opacity" />
                  <div className="relative">
                    <Avatar
                      src={user?.profilePicture}
                      alt={user?.name || 'Profile'}
                      size={32}
                      username={user?.username}
                    />
                  </div>
                </div>
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-semibold text-white leading-tight">
                    {user?.name || username}
                  </span>
                  <span className="text-xs text-gray-400 leading-tight">
                    @{username}
                  </span>
                </div>
                <FontAwesomeIcon 
                  icon={faUser} 
                  className="hidden md:block text-gray-400 text-xs ml-1 group-hover:text-gray-300 transition-colors"
                />
              </button>
              
              {showDropdown && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowDropdown(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-gray-800 rounded-xl shadow-2xl border border-gray-700 py-2 z-50 overflow-hidden backdrop-blur-xl">
                    {/* User Info Header */}
                    <div className="px-4 py-3 border-b border-gray-700 bg-gradient-to-r from-gray-800 to-gray-700/50">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={user?.profilePicture}
                          alt={user?.name || 'Profile'}
                          size={40}
                          username={user?.username}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-white text-sm truncate">
                            {user?.name || username}
                          </div>
                          <div className="text-xs text-gray-400 truncate">
                            @{username}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-1">
                      <Link
                        to="/"
                        className="flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:bg-gray-700/50 hover:text-white transition-colors group"
                        onClick={() => setShowDropdown(false)}
                      >
                        <div className="w-8 flex items-center justify-center">
                          <FontAwesomeIcon icon={faHome} className="text-sm group-hover:scale-110 transition-transform" />
                        </div>
                        <span className="text-sm font-medium">Home</span>
                      </Link>
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:bg-gray-700/50 hover:text-white transition-colors group"
                        onClick={() => setShowDropdown(false)}
                      >
                        <div className="w-8 flex items-center justify-center">
                          <FontAwesomeIcon icon={faUser} className="text-sm group-hover:scale-110 transition-transform" />
                        </div>
                        <span className="text-sm font-medium">Profile</span>
                      </Link>
                      <div className="flex items-center gap-3 px-4 py-2.5 text-gray-500 cursor-not-allowed">
                        <div className="w-8 flex items-center justify-center">
                          <FontAwesomeIcon icon={faCog} className="text-sm" />
                        </div>
                        <span className="text-sm font-medium">Settings</span>
                        <span className="ml-auto text-xs bg-gray-700 text-gray-400 px-2 py-0.5 rounded-full">
                          Soon
                        </span>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-700 my-1" />
                    
                    {/* Logout */}
                    <div className="px-1">
                      <button
                        onClick={() => {
                          setShowDropdown(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors rounded-lg group"
                      >
                        <div className="w-8 flex items-center justify-center">
                          <FontAwesomeIcon icon={faSignOutAlt} className="text-sm group-hover:scale-110 transition-transform" />
                        </div>
                        <span className="text-sm font-medium">Logout</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
