import { useState, useEffect, useMemo } from 'react';
import { Signup } from './components/Signup';
import { Login } from './components/Login';
import { CreatePost } from './components/CreatePost';
import { Post } from './components/Post';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import './styles/App.css';

interface Comment {
  id: string;
  userId: string;
  username: string;
  text: string;
  createdAt: Date;
}

interface Poll {
  question: string;
  options: { id: string; text: string }[];
  duration: string;
  votes: { [key: string]: string[] };
  expiresAt: Date;
}

interface Promotion {
  websiteUrl: string;
  title: string;
  description: string;
  buttonText: string;
  buttonLink: string;
}

interface PostType {
  id: string;
  userId: string;
  username: string;
  text: string;
  imageUrl: string | null;
  poll: Poll | null;
  promotion: Promotion | null;
  likes: string[];
  shares: string[];
  comments: Comment[];
  createdAt: Date;
}

// Sample data ai generated
const INITIAL_POSTS: PostType[] = [
  {
    id: '1',
    userId: 'demo1',
    username: 'alex_wanderer',
    text: 'Just got back from an amazing hike! The views were absolutely breathtaking. Nature never fails to amaze me. 🏔️',
    imageUrl: 'https://images.unsplash.com/photo-1600257729950-13a634d32697?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuYXR1cmUlMjBsYW5kc2NhcGUlMjBtb3VudGFpbnN8ZW58MXx8fHwxNzY5Nzg1Njg1fDA&ixlib=rb-4.1.0&q=80&w=1080',
    poll: null,
    promotion: null,
    likes: ['demo2', 'demo3'],
    shares: ['demo3'],
    comments: [
      {
        id: 'c1',
        userId: 'demo2',
        username: 'sarah_coffee',
        text: 'Wow! Where is this? I need to visit!',
        createdAt: new Date(Date.now() - 3600000)
      }
    ],
    createdAt: new Date(Date.now() - 7200000)
  },
  {
    id: '2',
    userId: 'demo2',
    username: 'sarah_coffee',
    text: 'What should I have for lunch today? 🤔',
    imageUrl: null,
    poll: {
      question: 'Vote for my lunch!',
      options: [
        { id: 'opt1', text: 'Pizza 🍕' },
        { id: 'opt2', text: 'Sushi 🍣' },
        { id: 'opt3', text: 'Burger 🍔' }
      ],
      duration: '24h',
      votes: {
        'opt1': ['demo1'],
        'opt2': ['demo3'],
        'opt3': []
      },
      expiresAt: new Date(Date.now() + 86400000)
    },
    promotion: null,
    likes: ['demo1'],
    shares: [],
    comments: [],
    createdAt: new Date(Date.now() - 10800000)
  },
  {
    id: '3',
    userId: 'demo3',
    username: 'mike_captures',
    text: '',
    imageUrl: null,
    poll: null,
    promotion: {
      websiteUrl: 'https://example-photography.com',
      title: '50% Off Photography Course! 📸',
      description: 'Learn professional photography from industry experts. Limited time offer - upgrade your photography skills today!',
      buttonText: 'Enroll Now',
      buttonLink: 'https://example-photography.com/courses'
    },
    likes: ['demo1', 'demo2'],
    shares: ['demo1', 'demo2'],
    comments: [
      {
        id: 'c2',
        userId: 'demo1',
        username: 'alex_wanderer',
        text: 'This looks interesting!',
        createdAt: new Date(Date.now() - 5400000)
      }
    ],
    createdAt: new Date(Date.now() - 14400000)
  }
];

const DEMO_USERS = ['alex_wanderer', 'sarah_coffee', 'mike_captures'];

interface User {
  id: string;
  username: string;
  email: string;
  password: string;
}

export default function App() {
  const [authMode, setAuthMode] = useState('login'); // signup or login
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<PostType[]>([]);
  const [allUsers, setAllUsers] = useState(DEMO_USERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('recent');
  const [loading, setLoading] = useState(false);

  // Load user from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('social-post-3w_currentUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // Load posts from database after user login
  const loadPosts = async () => {
    setLoading(true);
    try {
      // Get user data from localStorage for authentication
      const userData = localStorage.getItem('social-post-3w_currentUser');
      const user = userData ? JSON.parse(userData) : null;
      
      if (!user || !user.accessToken) {
        console.error('User not authenticated or no access token');
        console.log('User data:', user);
        setPosts(INITIAL_POSTS);
        return;
      }
      
      console.log('Making request with token:', user.accessToken.substring(0, 20) + '...');
      console.log('Full authorization header will be:', `Bearer ${user.accessToken.substring(0, 20)}...`);
      
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001/api/v1'}/posts`, {
        headers: {
          'Authorization': `Bearer ${user.accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('Response received:', response.status, response.statusText);
      console.log(response);
      
      if (!response.ok) {
        // Try to get error details from response
        let errorData;
        try {
          errorData = await response.json();
          console.error('API Error Details:', errorData);
        } catch (e) {
          console.error('Could not parse error response');
        }
        
        if (response.status === 401) {
          console.error('Authentication failed - token may be expired');
        } else if (response.status === 500) {
          console.error('Server error - likely database populate() issue');
          console.log('This might be due to missing User references in the database');
        }
        
        // For 500 errors, fall back to demo data immediately
        if (response.status === 500) {
          console.log('Falling back to demo data due to server error');
          setPosts(INITIAL_POSTS);
          return;
        }
        
        throw new Error(`Failed to load posts: ${response.status} ${response.statusText}`);
      }
      const responseData = await response.json();
      
      // Handle API response structure: {statusCode, data: {feed: [...], total}, message, success}
      if (responseData.success && responseData.data && Array.isArray(responseData.data.feed)) {
        const apiPosts = responseData.data.feed;
        
        // Map API response to our PostType format
        const mappedPosts: PostType[] = apiPosts.map((post: any) => ({
          id: post._id,
          userId: post.userId || post._id,
          username: post.username,
          text: post.content || post.text || '',
          imageUrl: post.image || null,
          poll: post.type === 'POLL' && post.poll ? {
            question: post.poll.question,
            options: post.poll.options.map((opt: any) => ({
              id: opt._id,
              text: opt.text
            })),
            duration: '7 days',
            votes: post.poll.options.reduce((acc: any, opt: any) => {
              acc[opt._id] = opt.votes || [];
              return acc;
            }, {}),
            expiresAt: new Date(post.poll.expiresAt)
          } : null,
          promotion: post.type === 'PROMOTION' && post.promotion ? {
            websiteUrl: post.promotion.websiteLink || '',
            title: post.promotion.title,
            description: post.promotion.description,
            buttonText: post.promotion.buttonText,
            buttonLink: post.promotion.buttonLink
          } : null,
          likes: post.likedBy || [],
          shares: [],
          comments: post.comments.map((comment: any) => ({
            id: Math.random().toString(36).substring(7),
            userId: comment.userId || Math.random().toString(36).substring(7),
            username: comment.username,
            text: comment.content,
            createdAt: new Date()
          })),
          createdAt: new Date()
        }));
        
        setPosts(mappedPosts);
      } else {
        console.warn('API response is not in expected format, using fallback');
        setPosts(INITIAL_POSTS);
      }
    } catch (error) {
      console.error('Failed to load posts:', error);
      // Fallback to demo data
      setPosts(INITIAL_POSTS);
    } finally {
      setLoading(false);
    }
  };

  // Load posts when user is authenticated
  useEffect(() => {
    if (currentUser) {
      loadPosts();
    }
  }, [currentUser]);

  const handleSignup = (username: string, email: string) => {
    const newUser = {
      id: Date.now().toString(),
      username,
      email,
      password: '' // Password not returned from signup
    };

    // Save to users list
    const existingUsers = JSON.parse(localStorage.getItem('socialHub_users') || '[]');
    existingUsers.push(newUser);
    localStorage.setItem('socialHub_users', JSON.stringify(existingUsers));

    // Add to all users list
    if (!allUsers.includes(username)) {
      setAllUsers([...allUsers, username]);
    }

    // Switch to login
    setAuthMode('login');
  };

  const handleLogin = (user: User) => {
    console.log('Handling login for user:', user);
    setCurrentUser(user);
    localStorage.setItem('social-post-3w_currentUser', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('social-post-3w_currentUser');
  };

  const handleCreatePost = (text: string, imageUrl: string | null, poll: Poll | null, promotion: Promotion | null) => {
    if (!currentUser) return;

    const newPost = {
      id: Date.now().toString(),
      userId: currentUser.id,
      username: currentUser.username,
      text,
      imageUrl,
      poll,
      promotion,
      likes: [],
      shares: [],
      comments: [],
      createdAt: new Date()
    };

    setPosts([newPost, ...posts]);
  };

  const handleLike = (postId: string) => {
    if (!currentUser) return;

    setPosts(posts.map(post => {
      if (post.id === postId) {
        const isLiked = post.likes.includes(currentUser.id);
        return {
          ...post,
          likes: isLiked
            ? post.likes.filter(id => id !== currentUser.id)
            : [...post.likes, currentUser.id]
        };
      }
      return post;
    }));
  };

  const handleComment = (postId: string, text: string) => {
    if (!currentUser) return;

    setPosts(posts.map(post => {
      if (post.id === postId) {
        const newComment = {
          id: Date.now().toString(),
          userId: currentUser.id,
          username: currentUser.username,
          text,
          createdAt: new Date()
        };
        return {
          ...post,
          comments: [...post.comments, newComment]
        };
      }
      return post;
    }));
  };

  const handleVote = (postId: string, optionId: string) => {
    if (!currentUser) return;

    setPosts(posts.map(post => {
      if (post.id === postId && post.poll) {
        // Check if user already voted
        const hasVoted = Object.values(post.poll.votes).some((voters: string[]) => voters.includes(currentUser.id));
        if (hasVoted) return post;

        // Add vote
        const newVotes: { [key: string]: string[] } = { ...post.poll.votes };
        if (!newVotes[optionId]) {
          newVotes[optionId] = [];
        }
        newVotes[optionId] = [...newVotes[optionId], currentUser.id];

        return {
          ...post,
          poll: {
            ...post.poll,
            votes: newVotes
          }
        };
      }
      return post;
    }));
  };

  const handleShare = (postId: string) => {
    if (!currentUser) return;

    setPosts(posts.map(post => {
      if (post.id === postId) {
        const isShared = post.shares.includes(currentUser.id);
        return {
          ...post,
          shares: isShared
            ? post.shares.filter(id => id !== currentUser.id)
            : [...post.shares, currentUser.id]
        };
      }
      return post;
    }));
  };

  // Filter and search posts
  const filteredPosts = useMemo(() => {
    // Ensure posts is always an array
    const postsArray = Array.isArray(posts) ? posts : [];
    let result = [...postsArray];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(post => {
        const textMatch = post.text.toLowerCase().includes(query);
        const usernameMatch = post.username.toLowerCase().includes(query);
        const pollMatch = post.poll?.question.toLowerCase().includes(query);
        const promotionMatch = post.promotion?.title.toLowerCase().includes(query) || 
                               post.promotion?.description.toLowerCase().includes(query);
        return textMatch || usernameMatch || pollMatch || promotionMatch;
      });
    }

    // Apply sorting filter
    switch (activeFilter) {
      case 'most-liked':
        result.sort((a, b) => b.likes.length - a.likes.length);
        break;
      case 'most-commented':
        result.sort((a, b) => b.comments.length - a.comments.length);
        break;
      case 'most-shared':
        result.sort((a, b) => b.shares.length - a.shares.length);
        break;
      case 'recent':
      default:
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    return result;
  }, [posts, searchQuery, activeFilter]);

  // Calculate totals
  const totalLikes = posts.reduce((sum, post) => sum + post.likes.length, 0);
  const totalComments = posts.reduce((sum, post) => sum + post.comments.length, 0);

  if (!currentUser) {
    if (authMode === 'signup') {
      return <Signup onSignup={handleSignup} onSwitchToLogin={() => setAuthMode('login')} />;
    } else {
      return <Login onLogin={handleLogin} onSwitchToSignup={() => setAuthMode('signup')} />;
    }
  }

  return (
    <div className="app-container">
      <Header
        username={currentUser.username}
        totalUsers={allUsers.length}
        totalPosts={posts.length}
        totalLikes={totalLikes}
        totalComments={totalComments}
        onLogout={handleLogout}
      />

      <main className="app-main">
        <CreatePost
          username={currentUser.username}
          onCreatePost={handleCreatePost}
        />

        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
        />

        <div>
          {loading ? (
            <div className="empty-state">
              <p>Loading posts...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <p>No posts yet. Be the first to share something!</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="empty-state">
              <p>No posts found matching your search.</p>
            </div>
          ) : (
            filteredPosts.map(post => (
              <Post
                key={post.id}
                post={post}
                currentUserId={currentUser.id}
                currentUsername={currentUser.username}
                onLike={handleLike}
                onComment={handleComment}
                onVote={handleVote}
                onShare={handleShare}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
