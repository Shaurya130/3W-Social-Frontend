
  # Social Media Platform - 3W Frontend

A modern React-based social media platform with real-time posting, JWT authentication, and multimedia content support. Built with TypeScript, Vite, and custom CSS styling.

## 🌟 Features

- **User Authentication**: JWT-based login/signup system with secure token management
- **Multi-format Posts**: Support for text posts, image uploads, polls, and promotional content
- **Real-time Interactions**: Like, comment, share, and vote on posts with optimistic UI updates  
- **File Upload System**: Direct device file selection and upload with FormData API
- **Responsive Design**: Mobile-first responsive interface with custom CSS styling
- **Type Safety**: Full TypeScript implementation with proper type definitions
- **Environment Configuration**: Configurable backend API endpoints via environment variables

## 🚀 Tech Stack

- **Frontend**: React 18.3.1 + TypeScript
- **Build Tool**: Vite 6.3.5 with Hot Module Replacement (HMR)
- **Styling**: Custom CSS with responsive design principles
- **Icons**: Lucide React for consistent iconography
- **Authentication**: JWT tokens with localStorage persistence
- **File Handling**: Native File API with FormData for uploads
- **State Management**: React hooks with optimistic UI patterns

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "3W frontend"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   VITE_BACKEND_URL=http://localhost:5001/api/v1
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:5173`

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_BACKEND_URL` | Backend API base URL | `http://localhost:5001/api/v1` |

> **Note**: Vite requires the `VITE_` prefix for environment variables to be accessible in the browser.

## 🎯 API Integration

The application integrates with a backend API for the following operations:

- **Authentication**: `POST /users/login`, `POST /users/logout`
- **Posts**: `GET /posts`, `POST /posts/create-post`
- **Polls**: `POST /posts/create-poll`
- **Promotions**: `POST /posts/create-promotion`
- **Interactions**: `POST /posts/:id/toggle-like`, `POST /posts/:id/add-comment`, `POST /posts/:id/vote`, `POST /posts/:id/share`

All API calls include JWT authentication headers and proper error handling.

## 📁 Project Structure

```
src/
├── app/
│   ├── App.tsx                 # Main application component
│   ├── components/             # React components
│   │   ├── CreatePost.tsx      # Post creation with multi-format support
│   │   ├── Post.tsx           # Post display and interactions
│   │   ├── Login.tsx          # Authentication form
│   │   ├── Header.tsx         # Navigation and user actions
│   │   ├── FilterBar.tsx      # Content filtering
│   │   └── ui/               # Reusable UI components
│   └── styles/               # Component-specific CSS
├── styles/                   # Global styles
│   ├── index.css            # Global styles and variables
│   ├── tailwind.css         # Utility classes
│   └── theme.css           # Theme configuration
└── main.tsx                # Application entry point
```

## 🎨 Features Overview

### Post Creation
- **Text Posts**: Rich text with emoji picker support
- **Image Posts**: Device file selection with preview
- **Polls**: Multi-option polls with expiration dates
- **Promotions**: Business content with call-to-action buttons

### User Interactions
- **Like System**: Toggle likes with real-time updates
- **Comments**: Add and view post comments
- **Voting**: Poll participation with result tracking
- **Sharing**: Social sharing functionality

### Authentication Flow
- **Login/Signup**: Secure JWT-based authentication
- **Token Management**: Automatic token refresh and storage
- **Protected Routes**: Authentication-required API calls
- **Session Persistence**: Maintain login state across browser sessions

## 🛠️ Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Development Guidelines

- All components are written in TypeScript with proper type definitions
- API calls use the unified environment variable approach for backend URLs
- Error handling includes both network errors and API response errors
- UI updates use optimistic rendering for better user experience

## 🔒 Security

- JWT tokens are stored securely in localStorage
- All API endpoints require authentication
- File uploads are validated on both client and server
- Environment variables protect sensitive configuration

## 🎮 Usage Examples

### Creating a Text Post
```typescript
// Text with optional image
const createPost = async (content: string, image?: File) => {
  const formData = new FormData();
  formData.append('content', content);
  if (image) formData.append('image', image);
  // API call with JWT auth
};
```

### User Authentication
```typescript
const loginUser = async (email: string, password: string) => {
  const response = await fetch(`${BACKEND_URL}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  // Handle JWT token storage
};
```

## 📱 Responsive Design

The application is built with mobile-first responsive design principles:
- Adaptive layouts for mobile, tablet, and desktop
- Touch-friendly interface elements
- Optimized image handling and loading
- Smooth animations and transitions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Original design concept from [Figma](https://www.figma.com/design/hUOVMi24vXh2W7iaJaQmp7/Social-Post-Feature)
- Icons provided by [Lucide React](https://lucide.dev/)
- Built with [Vite](https://vitejs.dev/) and [React](https://react.dev/)

---

**Happy coding! 🚀**
  