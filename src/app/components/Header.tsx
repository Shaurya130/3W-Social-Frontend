import { LogOut, Users, FileText, Heart, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import '../styles/Header.css';

interface HeaderProps {
  username: string;
  totalUsers: number;
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  onLogout: () => void;
}

export function Header({ username, totalUsers, totalPosts, totalLikes, totalComments, onLogout }: HeaderProps) {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    
    try {
      // Get user data for authentication
      const userData = localStorage.getItem('social-post-3w_currentUser');
      const user = userData ? JSON.parse(userData) : null;
      
      if (user && user.accessToken) {
        // Try to call logout endpoint if it exists, but don't fail if it doesn't
        await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001/api/v1'}/users/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${user.accessToken}`,
            'Content-Type': 'application/json'
          }
        }).catch(error => {
          console.log('Logout endpoint not available or failed:', error);
        });
      }
      
      await new Promise(resolve => setTimeout(resolve, 300));
      onLogout();
    } catch (error) {
      console.error('Logout failed:', error);
      // Still logout locally even if API fails
      onLogout();
    } finally {
      setLoading(false);
    }
  };
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-main">
          <div className="header-logo">
            <h1>SocialHub</h1>
            <p>@{username}</p>
          </div>

          <div className="header-right">
            <div className="header-stats">
              <div className="header-stat">
                <Users className="header-stat-icon" size={16} />
                <span>{totalUsers}</span>
              </div>
              <span className="header-divider">•</span>
              <div className="header-stat">
                <FileText className="header-stat-icon" size={16} />
                <span>{totalPosts}</span>
              </div>
              <span className="header-divider">•</span>
              <div className="header-stat">
                <Heart className="header-stat-icon" size={16} />
                <span>{totalLikes}</span>
              </div>
              <span className="header-divider">•</span>
              <div className="header-stat">
                <MessageCircle className="header-stat-icon" size={16} />
                <span>{totalComments}</span>
              </div>
            </div>

            <button onClick={handleLogout} className="header-logout" disabled={loading}>
              <LogOut size={18} />
              <span>{loading ? 'Logging out...' : 'Logout'}</span>
            </button>
          </div>
        </div>

        <div className="header-mobile-stats">
          <Users size={12} /> {totalUsers}
          <span>•</span>
          <FileText size={12} /> {totalPosts}
          <span>•</span>
          <Heart size={12} /> {totalLikes}
          <span>•</span>
          <MessageCircle size={12} /> {totalComments}
        </div>
      </div>
    </header>
  );
}
