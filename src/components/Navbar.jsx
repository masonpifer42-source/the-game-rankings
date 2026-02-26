import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { useToast } from '../lib/ToastContext'
import { getAvatarColor, getInitials } from '../lib/utils'
import AuthModal from './AuthModal'
import styles from './Navbar.module.css'

export default function Navbar({ onPostReview }) {
  const { user, profile, signOut } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [showAuth, setShowAuth] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)

  async function handleSignOut() {
    try {
      await signOut()
      showToast('Signed out. See you next game! 👋')
      navigate('/')
    } catch (e) {
      showToast('Error signing out', '❌')
    }
    setShowDropdown(false)
  }

  function handlePostReview() {
    if (!user) {
      setShowAuth(true)
    } else {
      onPostReview()
    }
  }

  const isActive = (path) => location.pathname === path

  return (
    <>
      <nav className={styles.nav}>
        <Link to="/" className={styles.logo}>
          <span>THE</span> GAME RANKINGS
        </Link>

        <ul className={styles.links}>
          <li><Link to="/" className={isActive('/') ? styles.active : ''}>Home</Link></li>
          <li><Link to="/browse" className={isActive('/browse') ? styles.active : ''}>Browse</Link></li>
          <li><Link to="/top" className={isActive('/top') ? styles.active : ''}>Top Rated</Link></li>
        </ul>

        <div className={styles.actions}>
          {user ? (
            <>
              <button className="btn btn-primary" onClick={handlePostReview}>
                + Post Review
              </button>
              <div className={styles.avatarWrap} onClick={() => setShowDropdown(v => !v)}>
                <div
                  className="avatar"
                  style={{
                    background: getAvatarColor(profile?.username || ''),
                    color: '#000',
                    width: 34, height: 34,
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  {getInitials(profile?.username || user.email)}
                </div>
                {showDropdown && (
                  <div className={styles.dropdown}>
                    <div className={styles.dropdownUser}>
                      <span>{profile?.username || user.email}</span>
                    </div>
                    <Link to="/profile" className={styles.dropdownItem} onClick={() => setShowDropdown(false)}>
                      My Reviews
                    </Link>
                    <button className={styles.dropdownItem} onClick={handleSignOut}>
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button className="btn btn-ghost" onClick={() => setShowAuth(true)}>Log In</button>
              <button className="btn btn-primary" onClick={() => setShowAuth(true)}>Join Free</button>
            </>
          )}
        </div>
      </nav>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  )
}
