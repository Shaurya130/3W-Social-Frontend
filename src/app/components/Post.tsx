import { useState } from 'react';
import { Heart, MessageCircle, Send, Share2 } from 'lucide-react';
import '../styles/Post.css';

interface PostProps {
  post: any;
  currentUserId: string;
  currentUsername: string;
  onLike: (postId: string) => void;
  onComment: (postId: string, text: string) => void;
  onVote: (postId: string, optionId: string) => void;
  onShare: (postId: string) => void;
}

export function Post({ post, currentUserId, currentUsername, onLike, onComment, onVote, onShare }: PostProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [selectedPollOption, setSelectedPollOption] = useState(null);
  const [loading, setLoading] = useState({
    like: false,
    comment: false,
    vote: false,
    share: false
  });

  const isLiked = post.likes.includes(currentUserId);
  const isShared = post.shares.includes(currentUserId);
  const timeAgo = getTimeAgo(post.createdAt);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim()) {
      setLoading(prev => ({ ...prev, comment: true }));
      
      try {
        // Get user data from localStorage
        const userData = localStorage.getItem('social-post-3w_currentUser');
        const user = userData ? JSON.parse(userData) : null;
        
        if (!user || !user.accessToken) {
          console.error('User not authenticated or no access token');
          // Still update UI optimistically
          onComment(post.id, commentText.trim());
          setCommentText('');
          return;
        }
        
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001/api/v1'}/posts/${post.id}/add-comment`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user.accessToken}`
          },
          body: JSON.stringify({ 
            content: commentText.trim()
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error('Comment API error:', response.status, errorData);
          
          if (response.status === 401) {
            console.error('Authentication failed - token may be expired');
          }
        }
        
        await new Promise(resolve => setTimeout(resolve, 300));
        onComment(post.id, commentText.trim());
        setCommentText('');
      } catch (error) {
        console.error('Failed to post comment:', error);
        // Still update UI optimistically
        onComment(post.id, commentText.trim());
        setCommentText('');
      } finally {
        setLoading(prev => ({ ...prev, comment: false }));
      }
    }
  };

  const handleVote = async () => {
    if (selectedPollOption && post.poll) {
      setLoading(prev => ({ ...prev, vote: true }));
      
      try {
        // Get user data from localStorage
        const userData = localStorage.getItem('social-post-3w_currentUser');
        const user = userData ? JSON.parse(userData) : null;
        
        if (!user || !user.accessToken) {
          console.error('User not authenticated or no access token');
          // Still update UI optimistically
          onVote(post.id, selectedPollOption);
          setSelectedPollOption(null);
          return;
        }
        
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001/api/v1'}/posts/${post.id}/vote`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user.accessToken}`
          },
          body: JSON.stringify({ 
            optionId: selectedPollOption
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error('Vote API error:', response.status, errorData);
          
          if (response.status === 401) {
            console.error('Authentication failed - token may be expired');
          }
        }
        
        await new Promise(resolve => setTimeout(resolve, 300));
        onVote(post.id, selectedPollOption);
        setSelectedPollOption(null);
      } catch (error) {
        console.error('Failed to vote:', error);
        // Still update UI optimistically
        onVote(post.id, selectedPollOption);
        setSelectedPollOption(null);
      } finally {
        setLoading(prev => ({ ...prev, vote: false }));
      }
    }
  };

  const handleLike = async () => {
    setLoading(prev => ({ ...prev, like: true }));
    
    try {
      // Get user data from localStorage
      const userData = localStorage.getItem('social-post-3w_currentUser');
      const user = userData ? JSON.parse(userData) : null;
      
      if (!user || !user.accessToken) {
        console.error('User not authenticated or no access token');
        // Still update UI optimistically
        onLike(post.id);
        return;
      }
      
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001/api/v1'}/posts/${post.id}/toggle-like`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.accessToken}`
        }
      });

      console.log(response);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Like API error:', response.status, errorData);
        
        if (response.status === 401) {
          console.error('Authentication failed - token may be expired');
        } else if (response.status === 500) {
          console.error('Server error - check if the post ID exists and API is properly configured');
        }
        
        // Still update UI optimistically for better UX
        onLike(post.id);
        return;
      }
      
      // If API succeeds, wait a bit and update UI
      await new Promise(resolve => setTimeout(resolve, 200));
      onLike(post.id);
    } catch (error) {
      console.error('Failed to like post:', error);
      
      // Update UI optimistically even if API fails
      onLike(post.id);
    } finally {
      setLoading(prev => ({ ...prev, like: false }));
    }
  };

  const handleShare = async () => {
    setLoading(prev => ({ ...prev, share: true }));
    
    try {
      // Get user data from localStorage
      const userData = localStorage.getItem('social-post-3w_currentUser');
      const user = userData ? JSON.parse(userData) : null;
      
      if (!user || !user.accessToken) {
        console.error('User not authenticated or no access token');
        // Still update UI optimistically
        onShare(post.id);
        return;
      }
      
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001/api/v1'}/posts/${post.id}/toggle-share`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.accessToken}`
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Share API error:', response.status, errorData);
        
        if (response.status === 401) {
          console.error('Authentication failed - token may be expired');
        }
      }
      
      await new Promise(resolve => setTimeout(resolve, 200));
      onShare(post.id);
    } catch (error) {
      console.error('Failed to share post:', error);
      // Still update UI optimistically
      onShare(post.id);
    } finally {
      setLoading(prev => ({ ...prev, share: false }));
    }
  };

  const hasVoted = post.poll && Object.values(post.poll.votes).some((voters: any) => voters.includes(currentUserId));
  const isPollExpired = post.poll && new Date() > new Date(post.poll.expiresAt);

  return (
    <div className="post-container">
      <div className="post-header">
        <div className="post-user-info">
          <div className="post-avatar">
            {post.username ? post.username.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="post-user-details">
            <p className="post-username">@{post.username || 'user'}</p>
            <p className="post-time">{timeAgo}</p>
          </div>
        </div>

        {post.text && (
          <p className="post-text">{post.text}</p>
        )}
      </div>

      {post.imageUrl && (
        <img 
          src={post.imageUrl} 
          alt="Post content" 
          className="post-image"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      )}

      {post.poll && (
        <div className="post-header">
          <div className="poll-container">
            <h3 className="poll-question">{post.poll.question}</h3>
            
            <div className="poll-options-list">
              {post.poll.options.map((option: any) => {
                const votes = post.poll.votes[option.id]?.length || 0;
                const totalVotes = Object.values(post.poll.votes).reduce((sum: number, voters: any) => sum + voters.length, 0);
                const percentage = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
                const userVoted = post.poll.votes[option.id]?.includes(currentUserId);

                return (
                  <div
                    key={option.id}
                    className={`poll-option ${selectedPollOption === option.id || userVoted ? 'selected' : ''}`}
                    onClick={() => {
                      if (!hasVoted && !isPollExpired) {
                        setSelectedPollOption(option.id);
                      }
                    }}
                  >
                    {(hasVoted || isPollExpired) && (
                      <div className="poll-option-background" style={{ width: `${percentage}%` }} />
                    )}
                    <div className="poll-option-content">
                      <span className="poll-option-text">{option.text}</span>
                      {(hasVoted || isPollExpired) && (
                        <span className="poll-option-percentage">{percentage}%</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {!hasVoted && !isPollExpired && (
              <button
                onClick={handleVote}
                disabled={!selectedPollOption}
                className="poll-vote-button"
              >
                Vote
              </button>
            )}

            <div className="poll-info">
              <span>
                {Object.values(post.poll.votes).reduce((sum: number, voters: any) => sum + voters.length, 0)} votes
              </span>
              <span>
                {isPollExpired ? 'Poll ended' : `Ends ${getTimeAgo(post.poll.expiresAt)}`}
              </span>
            </div>
          </div>
        </div>
      )}

      {post.promotion && (
        <div className="post-header">
          <div className="promotion-container">
            <span className="promotion-badge">PROMOTED</span>
            <h2 className="promotion-title">{post.promotion.title}</h2>
            <p className="promotion-description">{post.promotion.description}</p>
            {post.promotion.websiteUrl && (
              <a
                href={post.promotion.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="promotion-website"
              >
                {post.promotion.websiteUrl}
              </a>
            )}
            <a
              href={post.promotion.buttonLink}
              target="_blank"
              rel="noopener noreferrer"
              className="promotion-button"
            >
              {post.promotion.buttonText}
            </a>
          </div>
        </div>
      )}

      <div className="post-actions-section">
        <div className="post-actions">
          <button
            onClick={handleLike}
            className={`post-action-button ${isLiked ? 'liked' : ''}`}
            disabled={loading.like}
          >
            <Heart />
            <span>{post.likes.length}</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="post-action-button"
          >
            <MessageCircle />
            <span>{post.comments.length}</span>
          </button>

          <button
            onClick={handleShare}
            className={`post-action-button ${isShared ? 'shared' : ''}`}
            disabled={loading.share}
          >
            <Share2 />
            <span>{post.shares.length}</span>
          </button>
        </div>

        {showComments && (
          <div className="post-comments-section">
            {post.comments.length > 0 && (
              <div className="post-comments-list">
                {post.comments.map((comment: any) => (
                  <div key={comment.id} className="post-comment">
                    <div className="comment-avatar">
                      {comment.username ? comment.username.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div className="comment-content">
                      <div className="comment-bubble">
                        <p className="comment-username">@{comment.username || 'user'}</p>
                        <p className="comment-text">{comment.text}</p>
                      </div>
                      <p className="comment-time">{getTimeAgo(comment.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmitComment} className="post-add-comment">
              <div className="post-add-comment-avatar">
                {currentUsername ? currentUsername.charAt(0).toUpperCase() : 'U'}
              </div>
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="post-add-comment-input"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="post-add-comment-button"
              >
                <Send />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function getTimeAgo(date: Date | string): string {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
  
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(date).toLocaleDateString();
}
