# Chat & Call App

A modern chat and video call application built with Next.js, Socket.IO, and PostgreSQL.

## Features

- **Real-time Chat**: Send and receive messages instantly with typing indicators
- **Audio & Video Calls**: Make crystal-clear calls with friends
- **Friend Management**: Add friends via email and manage friend requests
- **Modern UI**: Beautiful interface with gradients, animations, and responsive design
- **Authentication**: Secure email OTP authentication with NextAuth
- **Optimized Performance**: Implements debouncing, throttling, and other optimization techniques

## Tech Stack

- **Frontend**: Next.js 15, React 19, TailwindCSS 4
- **Backend**: Next.js API Routes, Socket.IO
- **Database**: PostgreSQL with pg-pool
- **Authentication**: NextAuth.js
- **Real-time Communication**: Socket.IO, WebRTC (Simple Peer)
- **State Management**: Zustand
- **Form Handling**: React Hook Form with Zod validation
- **UI Components**: Radix UI primitives

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/chat_and_call.git
cd chat_and_call
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the root directory with the following variables:
```
# Database Configuration
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DATABASE=chat_and_call_db

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_key_change_this_in_production

# Email Configuration for OTP
EMAIL_SERVER_HOST=smtp.example.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your_email@example.com
EMAIL_SERVER_PASSWORD=your_email_password
EMAIL_FROM=noreply@yourchatapp.com

# Socket.io Configuration
SOCKET_PORT=3001
```

4. Initialize the database:
```bash
# Start your PostgreSQL server
# Then initialize tables by calling the API endpoint:
curl -X POST http://localhost:3000/api/init-db
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
chat_and_call/
├── public/             # Static assets
├── server.js           # Custom server for Socket.IO
├── src/
│   ├── app/            # Next.js App Router
│   │   ├── api/        # API routes
│   │   ├── auth/       # Authentication pages
│   │   └── (protected) # Protected routes
│   ├── components/     # UI components
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Utility functions and services
│   ├── store/          # Zustand store
│   └── types/          # TypeScript type definitions
└── package.json        # Dependencies and scripts
```

## Deployment

This application can be deployed on Vercel with the following considerations:

1. Set up a PostgreSQL database (e.g., using Supabase, Neon, or any other PostgreSQL provider)
2. Configure environment variables in your Vercel project settings
3. For Socket.IO functionality on serverless, consider using a service like Pusher or a separate Socket.IO server

## License

[MIT](LICENSE)

## Acknowledgements

- [Next.js](https://nextjs.org/)
- [Socket.IO](https://socket.io/)
- [NextAuth.js](https://next-auth.js.org/)
- [Radix UI](https://www.radix-ui.com/)
- [TailwindCSS](https://tailwindcss.com/)
