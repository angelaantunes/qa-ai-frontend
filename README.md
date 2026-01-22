# QA-AI Frontend

AI-powered test generation platform for automated QA workflows.

##  Features

- **Authentication System**: Secure login with JWT
- **Workspace Management**: Organize projects and repositories
- **GitHub Integration**: Connect with GitHub repositories
- **Issue Tracking**: View and manage issues from GitHub
- **Board View**: Kanban-style board for issue management
- **Test Case Management**: Generate and manage test cases
- **Modern UI**: Built with React, Tailwind CSS, and Radix UI

##  Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running (required for authentication and data)

##  Installation

1. Clone the repository:
```powershell
git clone https://github.com/YOUR_USERNAME/qa-ai.git
cd qa-ai
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
VITE_API_URL=http://localhost:3000
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at http://localhost:5173

##  Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

##  Project Structure

```
qa-ai/
 public/              # Static assets
 src/
    assets/         # Images, fonts, etc.
    components/     # React components
       ui/        # Reusable UI components
       Layout.jsx
       Login.jsx
       Workspaces.jsx
       ...
    hooks/         # Custom React hooks
    lib/           # Utility libraries
    services/      # API services
    utils/         # Helper functions
    App.jsx        # Main app component
    main.jsx       # Entry point
 .env               # Environment variables
 package.json
 vite.config.js
 tailwind.config.js
```

##  Authentication Flow

1. User lands on `/login`
2. After successful login, redirects to `/workspaces`
3. All routes except `/login` and `/register` require authentication
4. Protected routes automatically redirect to login if not authenticated

##  Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Radix UI** - Accessible component primitives
- **Lucide React** - Icons
- **Axios** - HTTP client

##  Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

##  Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:3000` |

##  Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

##  License

This project is licensed under the MIT License.

##  Authors

- Your Name - Initial work

##  Acknowledgments

- Built with modern web technologies
- Inspired by modern QA workflows
