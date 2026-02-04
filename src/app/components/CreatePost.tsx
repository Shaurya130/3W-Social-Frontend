import { useState, useRef } from 'react';
import { ImagePlus, X, Smile, BarChart3, Megaphone, Plus } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';
import '../styles/CreatePost.css';

interface CreatePostProps {
  username: string;
  onCreatePost: (text: string, imageUrl: string | null, poll: any, promotion: any) => void;
}

export function CreatePost({ username, onCreatePost }: CreatePostProps) {
  const [activeTab, setActiveTab] = useState('post');
  const [text, setText] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showImageInput, setShowImageInput] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Poll state
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState([
    { id: '1', text: '' },
    { id: '2', text: '' }
  ]);
  const [pollDuration, setPollDuration] = useState('24h');

  // Promotion state
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [promotionTitle, setPromotionTitle] = useState('');
  const [promotionDescription, setPromotionDescription] = useState('');
  const [buttonText, setButtonText] = useState('');
  const [buttonLink, setButtonLink] = useState('');

  const handleEmojiClick = (emojiData: any) => {
    const emoji = emojiData.emoji;
    const textarea = textareaRef.current as HTMLTextAreaElement | null;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newText = text.substring(0, start) + emoji + text.substring(end);
      setText(newText);
      
      // Set cursor position after emoji
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + emoji.length;
        textarea.focus();
      }, 0);
    } else {
      setText(text + emoji);
    }
    setShowEmojiPicker(false);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      
      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setShowImageInput(true);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setShowImageInput(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddPollOption = () => {
    const newOption = {
      id: Date.now().toString(),
      text: ''
    };
    setPollOptions([...pollOptions, newOption]);
  };

  const handleRemovePollOption = (id: string) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter(opt => opt.id !== id));
    }
  };

  const handlePollOptionChange = (id: string, value: string) => {
    setPollOptions(pollOptions.map(option => 
      option.id === id ? { ...option, text: value } : option
    ));
  };

  const createUnifiedPost = async (content: string, image: File | null) => {
    const userData = localStorage.getItem('social-post-3w_currentUser');
    const user = userData ? JSON.parse(userData) : null;
    
    if (!user || !user.accessToken) {
      console.error('User not authenticated');
      throw new Error('Authentication required');
    }

    const formData = new FormData();
    if (content.trim()) {
      formData.append('content', content.trim());
    }
    if (image) {
      formData.append('image', image);
    }

    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001/api/v1'}/posts/create-post`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${user.accessToken}`
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Post creation failed:', errorData);
      throw new Error('Failed to create post');
    }

    return await response.json();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (activeTab === 'post') {
        if (text.trim() || selectedImage) {
          await createUnifiedPost(text, selectedImage);
          await new Promise(resolve => setTimeout(resolve, 500));
          onCreatePost(text.trim(), selectedImage ? URL.createObjectURL(selectedImage) : null, null, null);
          setText('');
          handleRemoveImage();
        }
      } else if (activeTab === 'poll') {
        const validOptions = pollOptions.filter(opt => opt.text.trim());
        if (pollQuestion.trim() && validOptions.length >= 2) {
          const durationMs = pollDuration === '24h' ? 86400000 : pollDuration === '3d' ? 259200000 : 604800000;
          const poll = {
            question: pollQuestion.trim(),
            options: validOptions,
            duration: pollDuration,
            votes: {},
            expiresAt: new Date(Date.now() + durationMs)
          };
          
          // Create poll with API call
          const userData = localStorage.getItem('social-post-3w_currentUser');
          const user = userData ? JSON.parse(userData) : null;
          
          if (!user || !user.accessToken) {
            console.error('User not authenticated');
            throw new Error('Authentication required');
          }
          
          const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001/api/v1'}/posts/create-poll`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${user.accessToken}`
            },
            body: JSON.stringify({ 
              question: pollQuestion.trim(),
              options: pollOptions.filter(opt => opt.text.trim()).map(opt => opt.text.trim()),
              expiresAt: new Date(Date.now() + durationMs).toISOString()
            })
          });
          
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Poll creation failed:', errorData);
            throw new Error('Failed to create poll');
          }
          
          await new Promise(resolve => setTimeout(resolve, 500));
          onCreatePost(text.trim() || '', null, poll, null);
          setText('');
          setPollQuestion('');
          setPollOptions([
            { id: '1', text: '' },
            { id: '2', text: '' }
          ]);
          setPollDuration('24h');
        }
      } else if (activeTab === 'promotion') {
        if (promotionTitle.trim() && promotionDescription.trim() && buttonText.trim() && buttonLink.trim()) {
          const promotion = {
            websiteUrl: websiteUrl.trim(),
            title: promotionTitle.trim(),
            description: promotionDescription.trim(),
            buttonText: buttonText.trim(),
            buttonLink: buttonLink.trim()
          };
          
          // Create promotion with API call
          const userData = localStorage.getItem('social-post-3w_currentUser');
          const user = userData ? JSON.parse(userData) : null;
          
          if (!user || !user.accessToken) {
            console.error('User not authenticated');
            throw new Error('Authentication required');
          }
          
          const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001/api/v1'}/posts/create-promotion`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${user.accessToken}`
            },
            body: JSON.stringify({ 
              title: promotionTitle.trim(),
              description: promotionDescription.trim(),
              buttonText: buttonText.trim(),
              buttonLink: buttonLink.trim(),
              websiteLink: websiteUrl.trim()
            })
          });
          
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Promotion creation failed:', errorData);
            throw new Error('Failed to create promotion');
          }
          
          await new Promise(resolve => setTimeout(resolve, 500));
          onCreatePost('', null, null, promotion);
          setWebsiteUrl('');
          setPromotionTitle('');
          setPromotionDescription('');
          setButtonText('');
          setButtonLink('');
        }
      }
    } catch (error) {
      console.error('Failed to create post:', error);
    } finally {
      setLoading(false);
    }
  };

  const isSubmitDisabled = () => {
    if (activeTab === 'post') {
      return !text.trim() && !selectedImage;
    } else if (activeTab === 'poll') {
      const validOptions = pollOptions.filter(opt => opt.text.trim());
      return !pollQuestion.trim() || validOptions.length < 2;
    } else if (activeTab === 'promotion') {
      return !promotionTitle.trim() || !promotionDescription.trim() || !buttonText.trim() || !buttonLink.trim();
    }
    return true;
  };

  return (
    <div className="create-post-container">
      <div className="create-post-tabs">
        <button
          type="button"
          onClick={() => setActiveTab('post')}
          className={`create-post-tab ${activeTab === 'post' ? 'active' : ''}`}
        >
          <ImagePlus size={16} />
          Post
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('poll')}
          className={`create-post-tab ${activeTab === 'poll' ? 'active' : ''}`}
        >
          <BarChart3 size={16} />
          Poll
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('promotion')}
          className={`create-post-tab ${activeTab === 'promotion' ? 'active' : ''}`}
        >
          <Megaphone size={16} />
          Promotion
        </button>
      </div>

      <div className="create-post-user">
        <div className="create-post-avatar">
          {username ? username.charAt(0).toUpperCase() : 'U'}
        </div>
        <p className="create-post-username">@{username || 'user'}</p>
      </div>

      <form onSubmit={handleSubmit}>
        {activeTab === 'post' && (
          <>
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's on your mind?"
              className="create-post-textarea"
              rows={3}
            />

            {imagePreview && (
              <div className="create-post-image-preview">
                <img src={imagePreview} alt="Preview" className="preview-image" />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="create-post-image-remove"
                >
                  <X />
                </button>
              </div>
            )}

            <div className="create-post-actions">
              <div className="create-post-action-buttons">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageSelect}
                  accept="image/*"
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="create-post-image-button"
                >
                  <ImagePlus />
                  <span>Image</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="create-post-image-button"
                >
                  <Smile />
                  <span>Emoji</span>
                  {showEmojiPicker && (
                    <div className="create-post-emoji-picker-container">
                      <EmojiPicker
                        onEmojiClick={handleEmojiClick}
                        theme={"dark" as any}
                        width={320}
                        height={400}
                      />
                    </div>
                  )}
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitDisabled()}
                className="create-post-submit"
              >
                Post
              </button>
            </div>
          </>
        )}

        {activeTab === 'poll' && (
          <>
            <div className="create-post-textarea" style={{ marginBottom: '16px' }}>
              <input
                type="text"
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                placeholder="Ask a question..."
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  color: '#f3f4f6',
                  fontSize: '16px',
                  outline: 'none'
                }}
              />
            </div>

            <div className="poll-duration">
              <label>Poll duration</label>
              <select
                value={pollDuration}
                onChange={(e) => setPollDuration(e.target.value)}
              >
                <option value="24h">24 hours</option>
                <option value="3d">3 days</option>
                <option value="7d">7 days</option>
              </select>
            </div>

            <div className="poll-options">
              {pollOptions.map((option, index) => (
                <div key={option.id} className="poll-option-item">
                  <input
                    type="text"
                    value={option.text}
                    onChange={(e) => handlePollOptionChange(option.id, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="poll-option-input"
                  />
                  {pollOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePollOption(option.id)}
                      className="poll-option-remove"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddPollOption}
                className="poll-add-option"
              >
                <Plus size={16} />
                Add option
              </button>
            </div>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a description (optional)..."
              className="create-post-textarea"
              rows={2}
              style={{ marginTop: '16px' }}
            />

            <div className="create-post-actions">
              <div></div>
              <button
                type="submit"
                disabled={isSubmitDisabled()}
                className="create-post-submit"
              >
                Post Poll
              </button>
            </div>
          </>
        )}

        {activeTab === 'promotion' && (
          <>
            <div className="promotion-form">
              <div className="promotion-input-group">
                <label>Website URL (optional)</label>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com"
                />
              </div>

              <div className="promotion-input-group">
                <label>Promotion Title *</label>
                <input
                  type="text"
                  value={promotionTitle}
                  onChange={(e) => setPromotionTitle(e.target.value)}
                  placeholder="Enter promotion title"
                  required
                />
              </div>

              <div className="promotion-input-group">
                <label>Description *</label>
                <textarea
                  value={promotionDescription}
                  onChange={(e) => setPromotionDescription(e.target.value)}
                  placeholder="Describe your promotion..."
                  required
                />
              </div>

              <div className="promotion-input-group">
                <label>Button Text *</label>
                <input
                  type="text"
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
                  placeholder="e.g., Learn More, Shop Now"
                  required
                />
              </div>

              <div className="promotion-input-group">
                <label>Button Link *</label>
                <input
                  type="url"
                  value={buttonLink}
                  onChange={(e) => setButtonLink(e.target.value)}
                  placeholder="https://..."
                  required
                />
              </div>
            </div>

            <div className="create-post-actions">
              <div></div>
              <button
                type="submit"
                disabled={isSubmitDisabled()}
                className="create-post-submit"
              >
                Post Promotion
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
