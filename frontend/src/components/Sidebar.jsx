import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToastContext } from "../App";
import API from "../services/api";
import LoadingSpinner from "./LoadingSpinner";
import Avatar from "./Avatar";

const Sidebar = () => {
  const { user, fetchUser } = useAuth();
  const navigate = useNavigate();
  const { success, error: showError } = useToastContext();
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followedUsers, setFollowedUsers] = useState([]);

  useEffect(() => {
    if (user) {
      fetchUsers();
      if (user.following) {
        setFollowedUsers(user.following);
      }
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await API.get('/users');
      const currentUserId = user?._id || user?.id;
      const allUsers = response.data.filter(u => {
        const userId = u._id || u.id;
        const username = u.username || '';
        // Filter out current user, ali_khan, and ayesha_01
        return userId && 
               userId.toString() !== currentUserId?.toString() &&
               username !== 'ali_khan' &&
               username !== 'ayesha_01';
      });
      setSuggestedUsers(allUsers.slice(0, 2));
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId) => {
    try {
      const userIdStr = userId?.toString();
      if (!userIdStr) {
        showError('Invalid user ID');
        return;
      }
      
      const response = await API.post(`/users/${userIdStr}/follow`);
      
      if (response.data.following) {
        setFollowedUsers(prev => [...prev, userIdStr]);
        success('Followed successfully!');
      } else {
        setFollowedUsers(prev => prev.filter(id => id?.toString() !== userIdStr));
        success('Unfollowed successfully!');
      }
      
      if (fetchUser) {
        await fetchUser();
      }
    } catch (error) {
      console.error('Error following user:', error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          error.message || 
                          'Failed to follow user. Please try again.';
      showError(errorMessage);
    }
  };

  const handleProfileClick = (userId) => {
    navigate(`/profile/${userId}`);
  };

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getStats = () => {
    return {
      posts: user?.postsCount || 0,
      followers: formatNumber(user?.followers?.length || 0),
      following: user?.following?.length || 0
    };
  };

  const stats = getStats();

  if (loading && !user) {
    return <LoadingSpinner size="sm" />;
  }

  return (
    <>
      {/* Profile Card */}
      <div className="mb-6 bg-white rounded-2xl border border-gray-200/80 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
        <div className="p-6 text-center">
          <div className="mb-4 cursor-pointer group/avatar" onClick={() => navigate('/profile')}>
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full blur opacity-0 group-hover/avatar:opacity-50 transition-opacity" />
              <div className="relative">
                <Avatar
                  src={user?.profilePicture}
                  alt={user?.name || 'Profile'}
                  size={120}
                  username={user?.username}
                  onClick={() => navigate('/profile')}
                  style={{ cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>
          <h4 
            className="cursor-pointer hover:text-gray-700 transition-colors mb-1 text-gray-900 font-bold text-lg"
            onClick={() => navigate('/profile')}
          >
            {user?.name || 'User'}
          </h4>
          <p className="text-gray-500 text-sm font-medium mb-2">@{user?.username || 'username'}</p>
          <p className="text-gray-600 mb-6 text-sm leading-relaxed px-2">{user?.bio || 'No bio yet'}</p>

          <div className="flex justify-around mb-6 pt-4 border-t border-gray-200/80">
            <div>
              <h5 className="text-xl font-bold mb-0.5 text-gray-900">{stats.posts}</h5>
              <p className="text-gray-500 text-xs font-medium mb-0">Posts</p>
            </div>
            <div>
              <h5 className="text-xl font-bold mb-0.5 text-gray-900">{stats.followers}</h5>
              <p className="text-gray-500 text-xs font-medium mb-0">Followers</p>
            </div>
            <div>
              <h5 className="text-xl font-bold mb-0.5 text-gray-900">{stats.following}</h5>
              <p className="text-gray-500 text-xs font-medium mb-0">Following</p>
            </div>
          </div>

          <button
            onClick={() => navigate('/profile')}
            className="w-full py-2.5 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-800 text-white rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all font-semibold text-sm"
          >
            Edit Profile
          </button>
        </div>
      </div>

      {/* Suggested Users */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
        <div className="p-5 border-b border-gray-200/80 bg-gray-50/50">
          <h5 className="mb-0 font-bold text-gray-900 text-base">Suggested Users</h5>
        </div>
        <div className="p-5">
          {loading ? (
            <div className="py-8">
              <LoadingSpinner size="sm" />
            </div>
          ) : suggestedUsers.length > 0 ? (
            <div className="space-y-4">
              {suggestedUsers.map((suggestedUser) => {
                const userId = suggestedUser._id || suggestedUser.id;
                const userIdStr = userId?.toString();
                
                const isFollowing = followedUsers.some(id => {
                  const idStr = id?.toString();
                  return idStr === userIdStr;
                });
                
                return (
                  <div key={userIdStr || suggestedUser._id || suggestedUser.id} className="flex items-center group/user hover:bg-gray-50/50 p-2 rounded-xl transition-all duration-200 -mx-2">
                    <div className="mr-3 cursor-pointer group/avatar" onClick={() => handleProfileClick(userIdStr)}>
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full blur opacity-0 group-hover/avatar:opacity-50 transition-opacity" />
                        <div className="relative">
                          <Avatar
                            src={suggestedUser.profilePicture}
                            alt={suggestedUser.name}
                            size={48}
                            username={suggestedUser.username}
                            onClick={() => handleProfileClick(userIdStr)}
                            style={{ cursor: 'pointer' }}
                          />
                        </div>
                      </div>
                    </div>
                    <div 
                      className="flex-1 cursor-pointer min-w-0"
                      onClick={() => handleProfileClick(userIdStr)}
                    >
                      <h6 className="mb-0.5 font-bold text-gray-900 text-sm truncate group-hover/user:text-gray-700 transition-colors">{suggestedUser.name}</h6>
                      <p className="text-gray-500 text-xs mb-0 truncate">@{suggestedUser.username}</p>
                    </div>
                    <button
                      onClick={() => handleFollow(userIdStr)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                        isFollowing
                          ? 'bg-gradient-to-r from-gray-700 via-gray-600 to-gray-800 text-white hover:shadow-md hover:-translate-y-0.5'
                          : 'border border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400'
                      }`}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-center text-sm py-4">No suggestions available</p>
          )}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
