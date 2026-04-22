import { useState, useEffect } from 'react'
import axios from 'axios'

export function usePosts() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPosts = async () => {
    setLoading(true)
    setError(null)
    try {
      // Fetch posts + users in parallel
      const [postsRes, usersRes] = await Promise.all([
        axios.get('https://jsonplaceholder.typicode.com/posts?_limit=15'),
        axios.get('https://jsonplaceholder.typicode.com/users'),
      ])
      // Attach author name to each post
      const usersMap = {}
      usersRes.data.forEach((u) => { usersMap[u.id] = u })
      const enriched = postsRes.data.map((post) => ({
        ...post,
        author: usersMap[post.userId]?.name || 'Community Member',
        location: usersMap[post.userId]?.address?.city || 'India',
        avatar: usersMap[post.userId]?.name?.charAt(0).toUpperCase() || 'A',
        timeAgo: `${Math.floor(Math.random() * 48) + 1}h ago`,
        replies: Math.floor(Math.random() * 12),
        likes: Math.floor(Math.random() * 30),
      }))
      setPosts(enriched)
    } catch (err) {
      setError(err.message || 'Failed to load posts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  const addPost = async (newPost) => {
    try {
      const response = await axios.post('https://jsonplaceholder.typicode.com/posts', {
        title: newPost.title,
        body: newPost.body,
        userId: 1,
      })
      const optimistic = {
        ...response.data,
        id: Date.now(),
        author: 'You',
        location: 'My Village',
        avatar: 'Y',
        timeAgo: 'just now',
        replies: 0,
        likes: 0,
      }
      setPosts((prev) => [optimistic, ...prev])
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  return { posts, loading, error, refetch: fetchPosts, addPost }
}
