import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import API from '../services/api';
import { useToastContext } from '../App';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { success, error: showError } = useToastContext();

  // Fetch posts from API
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await API.get('/posts');
      
      // Transform API response to match component format and filter out ali_khan and ayesha_01 posts
      const transformedPosts = response.data
        .filter(post => {
          const username = post.user?.username || '';
          return username !== 'ali_khan' && username !== 'ayesha_01';
        })
        .map(post => ({
          id: post._id || post.id,
          userId: post.user?._id || post.user?.id,
          user: {
            name: post.user?.name || 'Unknown',
            username: post.user?.username || '@unknown',
            profilePic: post.user?.profilePicture || null
          },
          content: post.content || '',
          image: post.image || '',
          likes: post.likeCount || post.likes?.length || 0,
          comments: post.comments || [],
          time: post.createdAt ? new Date(post.createdAt).toLocaleString() : 'Just now'
        }));
      
      setPosts(transformedPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
      showError('Failed to load posts. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = async (newPost) => {
    try {
      // Create post via API
      const response = await API.post('/posts', {
        content: newPost.content,
        image: newPost.image || ''
      });

      const createdPost = {
        id: response.data._id || response.data.id,
        userId: response.data.user?._id || response.data.user?.id,
        user: {
          name: response.data.user?.name || 'You',
          username: response.data.user?.username || '@you',
          profilePic: response.data.user?.profilePicture || null
        },
        content: response.data.content || '',
        image: response.data.image || '',
        likes: 0,
        comments: [],
        time: 'Just now'
      };

      setPosts([createdPost, ...posts]);
      success('Post created successfully!');
      
      // Refresh posts to get updated list
      fetchPosts();
    } catch (error) {
      console.error('Error creating post:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.errors?.[0]?.msg || 'Failed to create post. Please try again.';
      showError(errorMessage);
      throw error;
    }
  };

  return (
    <>
      <Navbar />
      <div className="container mx-auto px-4 pt-20 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar */}
          <div className="lg:col-span-1">
            <Sidebar />
          </div>

          {/* Main Feed */}
          <div className="lg:col-span-3">
            <CreatePost onPostCreated={handlePostCreated} />
            
            <div id="postsContainer">
              {loading ? (
                <LoadingSpinner />
              ) : posts.length > 0 ? (
                posts.map(post => (
                  <PostCard key={post.id} post={post} />
                ))
              ) : (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-200/80 shadow-lg">
                  <div className="max-w-md mx-auto">
                    <div className="mb-4">
                      <svg className="w-20 h-20 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <h4 className="text-gray-700 mb-2 font-semibold text-lg">No posts yet</h4>
                    <p className="text-gray-500 text-sm">Be the first to share something with the community!</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Home
