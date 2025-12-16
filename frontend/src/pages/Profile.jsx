import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { useToastContext } from '../App';
import Avatar from '../components/Avatar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faShare, faUserFriends, faComment, faArrowLeft } from '@fortawesome/free-solid-svg-icons';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser, fetchUser } = useAuth();
  const navigate = useNavigate();
  const { error: showError, success: showSuccess } = useToastContext();
  
  const [profileUser, setProfileUser] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');
  const [isFollowing, setIsFollowing] = useState(false);
  const isOwnProfile = !id || id === currentUser?.id;

  useEffect(() => {
    fetchProfileData();
  }, [id]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const userId = id || currentUser?.id;
      
      if (!userId) {
        navigate('/login');
        return;
      }

      const userResponse = await API.get(`/users/${userId}`);
      const userData = userResponse.data.user || userResponse.data;
      
      setProfileUser(userData);
      
      const postsResponse = await API.get(`/users/${userId}`);
      const posts = postsResponse.data.posts || [];
      
      // Filter out posts from ali_khan and ayesha_01
      const filteredPosts = posts.filter(post => {
        const username = userData.username || '';
        return username !== 'ali_khan' && username !== 'ayesha_01';
      });
      
      const transformedPosts = filteredPosts.map(post => ({
        id: post._id || post.id,
        userId: userData._id || userData.id,
        user: {
          name: userData.name || 'Unknown',
          username: userData.username || '@unknown',
          profilePic: userData.profilePicture || null
        },
        content: post.content || '',
        image: post.image || '',
        likes: post.likeCount || post.likes?.length || 0,
        comments: post.comments || [],
        time: post.createdAt ? new Date(post.createdAt).toLocaleString() : 'Just now'
      }));
      
      setUserPosts(transformedPosts);
      
      if (!isOwnProfile && currentUser?.following) {
        setIsFollowing(currentUser.following.includes(userId));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      showError('Failed to load profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      const userId = id || profileUser?._id || profileUser?.id;
      if (!userId) {
        showError('User ID not found');
        return;
      }
      
      const userIdStr = userId.toString();
      const response = await API.post(`/users/${userIdStr}/follow`);
      
      setIsFollowing(response.data.following);
      
      if (showSuccess) {
        showSuccess(response.data.following ? 'Followed successfully!' : 'Unfollowed successfully!');
      }
      
      await fetchProfileData();
      
      if (currentUser && fetchUser) {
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

  if (loading) {
    return (
      <>
        <Navbar />
        <LoadingSpinner />
      </>
    );
  }

  if (!profileUser) {
    return (
      <>
        <Navbar />
        <div className="container mx-auto px-4 mt-6 max-w-7xl">
          <div className="text-center py-12">
            <h4 className="text-gray-600 mb-4">User not found</h4>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-800 text-white rounded-xl hover:shadow-lg transition-all"
            >
              Go Home
            </button>
          </div>
        </div>
      </>
    );
  }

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
      posts: profileUser.postsCount || 0,
      followers: formatNumber(profileUser.followers?.length || 0),
      following: profileUser.following?.length || 0
    };
  };

  const stats = getStats();

  return (
    <>
      <Navbar />
      <div className="container mx-auto px-4 pt-20 max-w-7xl">
        {/* Back button for other users' profiles */}
        {!isOwnProfile && (
          <button
            onClick={() => navigate(-1)}
            className="mb-4 text-gray-600 hover:text-gray-800 flex items-center gap-2 transition-colors"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            Back
          </button>
        )}

        {/* Profile Header Card */}
        <div className="mb-6 bg-white rounded-2xl border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden relative">
          {/* Gradient Header */}
          <div className="h-56 bg-gradient-to-r from-gray-500 via-gray-600 to-gray-700 relative">
            <div className="absolute inset-0 bg-gradient-to-br from-white/15 to-transparent" />
          </div>
          
          <div className="relative -mt-20 px-6 pb-6">
            <div className="flex flex-col md:flex-row md:items-end gap-6">
              <div className="text-center md:text-left">
                <div className="flex justify-center md:justify-start mb-4">
                  <Avatar
                    src={profileUser.profilePicture}
                    alt={profileUser.name || 'Profile'}
                    size={150}
                    username={profileUser.username}
                    style={{
                      border: '5px solid white',
                      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
                    }}
                  />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">{profileUser.name || 'User'}</h2>
                    <p className="text-gray-700 mb-2 font-medium">@{profileUser.username}</p>
                    <p className="text-gray-800 max-w-2xl mb-4">
                      {profileUser.bio || 'No bio available. Click edit to add one!'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {isOwnProfile ? (
                      <>
                        <button className="px-4 py-2 border-2 border-gray-300 bg-gray-700 text-white rounded-xl hover:bg-gray-600 hover:border-gray-500 transition-colors flex items-center gap-2">
                          <FontAwesomeIcon icon={faEdit} />
                          Edit Profile
                        </button>
                        <button className="px-4 py-2 border-2 border-gray-300 bg-gray-700 text-white rounded-xl hover:bg-gray-600 hover:border-gray-500 transition-colors flex items-center gap-2">
                          <FontAwesomeIcon icon={faShare} />
                          Share
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={handleFollow}
                        className={`px-6 py-2 rounded-xl font-medium transition-colors ${
                          isFollowing
                            ? 'border-2 border-gray-300 text-gray-700 hover:bg-gray-50'
                            : 'bg-gradient-to-r from-gray-700 via-gray-600 to-gray-800 text-white hover:shadow-lg'
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Stats */}
                <div className="flex gap-8">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{stats.posts}</div>
                    <div className="text-sm text-gray-700 font-medium">Posts</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{stats.followers}</div>
                    <div className="text-sm text-gray-700 font-medium">Followers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{stats.following}</div>
                    <div className="text-sm text-gray-700 font-medium">Following</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs for Posts/About */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-md">
          <div className="p-6">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6">
              <button
                onClick={() => setActiveTab('posts')}
                className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                  activeTab === 'posts'
                    ? 'border-gray-600 text-gray-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <FontAwesomeIcon icon={faComment} className="mr-2" />
                Posts
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                  activeTab === 'about'
                    ? 'border-gray-600 text-gray-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <FontAwesomeIcon icon={faUserFriends} className="mr-2" />
                About
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'posts' && (
              <div>
                {userPosts.length > 0 ? (
                  <div className="space-y-6">
                    {userPosts.map(post => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="mb-4">
                      <FontAwesomeIcon 
                        icon={faComment} 
                        className="text-6xl text-gray-300"
                      />
                    </div>
                    <h4 className="text-gray-700 mb-2 font-semibold text-lg">No posts yet</h4>
                    <p className="text-gray-500 text-sm">Start sharing your thoughts with the community!</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'about' && (
              <div>
                <h5 className="text-xl font-bold mb-4 text-gray-900">About {profileUser.name}</h5>
                <p className="text-gray-600 mb-6">
                  {profileUser.bio || 'No information available.'}
                </p>
                <div>
                  <h6 className="text-lg font-semibold mb-4 text-gray-900">Account Information</h6>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <strong className="text-gray-700">Username:</strong>
                      <p className="text-gray-600">@{profileUser.username}</p>
                    </div>
                    <div>
                      <strong className="text-gray-700">Email:</strong>
                      <p className="text-gray-600">{profileUser.email || 'Not available'}</p>
                    </div>
                    <div>
                      <strong className="text-gray-700">Member since:</strong>
                      <p className="text-gray-600">
                        {profileUser.createdAt 
                          ? new Date(profileUser.createdAt).toLocaleDateString()
                          : 'Recently joined'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
