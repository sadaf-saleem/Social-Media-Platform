import React, { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faImage, faVideo } from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'

const CreatePost = ({ onPostCreated }) => {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim() || loading) return

    setLoading(true)
    
    try {
      const newPost = {
        content: content.trim(),
        image: ''
      }

      setContent('')
      await onPostCreated(newPost)
    } catch (error) {
      console.error('Error in CreatePost:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mb-6 bg-white rounded-2xl border border-gray-200/80 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
      <div className="p-6">
        <form onSubmit={handleSubmit}>
          <div className="flex items-start mb-5">
            <div className="mr-3">
              <Avatar
                src={user?.profilePicture}
                alt={user?.name || 'User'}
                size={48}
                username={user?.username}
              />
            </div>
            <textarea
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-gray-400 resize-none min-h-[60px] transition-all text-[15px] leading-relaxed"
              rows={3}
            />
          </div>
          
          <div className="flex justify-between items-center pt-4 border-t border-gray-200/80">
            <div className="flex gap-2">
              <button
                type="button"
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 transition-all duration-200 flex items-center gap-2 font-medium text-sm"
              >
                <FontAwesomeIcon icon={faImage} className="text-sm" />
                Photo
              </button>
              <button
                type="button"
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 transition-all duration-200 flex items-center gap-2 font-medium text-sm"
              >
                <FontAwesomeIcon icon={faVideo} className="text-sm" />
                Video
              </button>
            </div>
            <button
              type="submit"
              disabled={!content.trim() || loading}
              className="px-6 py-2.5 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-800 text-white rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 font-semibold text-sm"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Posting...
                </span>
              ) : (
                'Post'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreatePost
