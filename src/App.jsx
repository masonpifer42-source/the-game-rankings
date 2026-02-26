import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './lib/AuthContext'
import { ToastProvider } from './lib/ToastContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Browse from './pages/Browse'
import TopRated from './pages/TopRated'
import Profile from './pages/Profile'
import PostReviewModal from './components/PostReviewModal'

function AppInner() {
  const [showPostReview, setShowPostReview] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  function handlePostSuccess() {
    setRefreshKey(k => k + 1)
  }

  return (
    <>
      <Navbar onPostReview={() => setShowPostReview(true)} />

      <Routes>
        <Route path="/" element={<Home key={refreshKey} />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/top" element={<TopRated />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>

      {showPostReview && (
        <PostReviewModal
          onClose={() => setShowPostReview(false)}
          onSuccess={handlePostSuccess}
        />
      )}
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppInner />
      </ToastProvider>
    </AuthProvider>
  )
}
