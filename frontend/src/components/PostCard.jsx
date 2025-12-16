import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHeart, faComment, faShare, faEllipsisH } from '@fortawesome/free-solid-svg-icons'
import Avatar from './Avatar'
import { useAuth } from '../context/AuthContext'

const PostCard = ({ post }) => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  
  // Add safe defaults for post data
  const safePost = {
    id: post?.id || Date.now(),
    userId: post?.userId || post?.user?._id || post?.user?.id,
    user: {
      name: post?.user?.name || 'Unknown User',
      username: post?.user?.username || '@unknown',
      profilePic: post?.user?.profilePicture || post?.user?.profilePic || null
    },
    content: post?.content || 'No content available',
    image: post?.image || '',
    likes: post?.likes || 0,
    comments: post?.comments || [],
    time: post?.time || 'Just now'
  }

  const [liked, setLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(safePost.likes || 0)
  const [showComments, setShowComments] = useState(false)
  const [comment, setComment] = useState('')
  const [commentsList, setCommentsList] = useState(safePost.comments || [])

  const handleProfileClick = () => {
    if (safePost.userId) {
      navigate(`/profile/${safePost.userId}`);
    }
  };

  const handleLike = () => {
    if (liked) {
      setLikesCount(prev => prev - 1)
    } else {
      setLikesCount(prev => prev + 1)
    }
    setLiked(!liked)
  }

  const handleCommentSubmit = (e) => {
    e.preventDefault()
    if (!comment.trim()) return

    const newComment = {
      id: Date.now(),
      user: {
        name: currentUser?.name || 'You',
        username: currentUser?.username,
        profilePic: currentUser?.profilePicture
      },
      text: comment,
      time: 'Just now'
    }

    setCommentsList([...commentsList, newComment])
    setComment('')
  }

  // Return null if no post
  if (!post) return null

  return (
    <div className="mb-6 bg-white rounded-2xl border border-gray-200/80 shadow-lg hover:shadow-2xl hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300 overflow-hidden relative group">
      {/* Gradient top border */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-500 via-gray-600 to-gray-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="p-6">
        {/* Post Header */}
        <div className="flex justify-between items-start mb-5">
          <div 
            className="flex items-center cursor-pointer hover:opacity-80 transition-all duration-200 group/profile"
            onClick={handleProfileClick}
          >
            <div className="mr-3 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full blur opacity-0 group-hover/profile:opacity-50 transition-opacity" />
              <div className="relative">
                <Avatar
                  src={safePost.user.profilePic}
                  alt={safePost.user.name}
                  size={48}
                  username={safePost.user.username}
                  onClick={handleProfileClick}
                  style={{ cursor: 'pointer' }}
                />
              </div>
            </div>
            <div>
              <h6 className="mb-0.5 font-bold text-gray-900 text-base group-hover/profile:text-gray-700 transition-colors">{safePost.user.name}</h6>
              <p className="text-gray-500 mb-0.5 text-sm font-medium">@{safePost.user.username}</p>
              <small className="text-gray-400 text-xs">{safePost.time}</small>
            </div>
          </div>
          <button className="text-gray-400 p-2 rounded-full hover:bg-gray-100 hover:text-gray-600 transition-all duration-200">
            <FontAwesomeIcon icon={faEllipsisH} className="text-sm" />
          </button>
        </div>

        {/* Post Content */}
        <p className="mb-4 text-gray-800 leading-relaxed text-[15px] font-normal">
          {safePost.content}
        </p>

        {/* Post Image (if any) */}
        {safePost.image && (
          <div className="mb-4 rounded-xl overflow-hidden border border-gray-200/50 shadow-sm">
            <img 
              src={safePost.image} 
              alt="Post" 
              className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              style={{ maxHeight: '400px' }}
              onError={(e) => {
                e.target.style.display = 'none'
              }}
            />
          </div>
        )}

        {/* Post Stats */}
        <div className="flex justify-between text-gray-500 text-sm mb-4 px-1">
          <span className="font-medium">{likesCount} {likesCount === 1 ? 'like' : 'likes'}</span>
          <span className="font-medium">{commentsList.length} {commentsList.length === 1 ? 'comment' : 'comments'}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-around border-t border-b border-gray-200/80 py-2.5 mb-4 -mx-6 px-6">
          <button 
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-decoration-none transition-all duration-200 ${
              liked 
                ? 'text-red-500 font-semibold bg-red-50' 
                : 'text-gray-600 hover:text-red-500 hover:bg-red-50/50'
            }`}
            onClick={handleLike}
          >
            <FontAwesomeIcon 
              icon={faHeart} 
              className={`${liked ? 'animate-pulse' : ''} transition-transform duration-200 ${liked ? 'scale-110' : 'hover:scale-110'}`}
            />
            <span className="font-medium">{liked ? 'Liked' : 'Like'}</span>
          </button>
          
          <button 
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-gray-600 hover:text-gray-700 hover:bg-gray-50 text-decoration-none transition-all duration-200"
            onClick={() => setShowComments(!showComments)}
          >
            <FontAwesomeIcon icon={faComment} className="transition-transform duration-200 hover:scale-110" />
            <span className="font-medium">Comment</span>
          </button>
          
          <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-gray-600 hover:text-gray-700 hover:bg-gray-50 text-decoration-none transition-all duration-200">
            <FontAwesomeIcon icon={faShare} className="transition-transform duration-200 hover:scale-110" />
            <span className="font-medium">Share</span>
          </button>
        </div>

        {/* Comments Section */}
        <div className={`transition-all duration-300 overflow-hidden ${
          showComments ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
        }`}>
          {/* Add Comment Form */}
          <form onSubmit={handleCommentSubmit} className="mb-4">
            <div className="flex items-center gap-3">
              <Avatar
                src={currentUser?.profilePicture}
                alt={currentUser?.name || 'You'}
                size={36}
                username={currentUser?.username}
              />
              <input
                type="text"
                placeholder="Write a comment..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-gray-400 focus:bg-white transition-all text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-800 text-white rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all text-sm font-semibold"
              >
                Post
              </button>
            </div>
          </form>

          {/* Comments List */}
          {commentsList.length > 0 ? (
            <div className="space-y-3">
              {commentsList.map(comment => (
                <div key={comment.id} className="flex items-start gap-3 animate-in fade-in duration-300">
                  <Avatar
                    src={comment?.user?.profilePic}
                    alt={comment?.user?.name || 'User'}
                    size={36}
                    username={comment?.user?.username}
                  />
                  <div className="flex-1 bg-gray-50/80 border border-gray-200/60 p-3.5 rounded-xl shadow-sm">
                    <div className="flex justify-between items-center mb-1.5">
                      <strong className="text-sm font-semibold text-gray-900">{comment?.user?.name || 'User'}</strong>
                      <small className="text-gray-400 text-xs">{comment?.time || ''}</small>
                    </div>
                    <p className="mb-0 text-sm text-gray-700 leading-relaxed">{comment?.text || ''}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <p className="text-sm">No comments yet. Be the first to comment!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PostCard
