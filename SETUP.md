# FormaChat - Installation Instructions

## Install GSAP for Animations

To enable the smooth GSAP animations on the landing page, install GSAP:

```bash
npm install gsap
```

## Start the Development Server

```bash
npm run dev
```

The app will run at `http://localhost:5176` (or next available port).

## Features Implemented

### 🎨 Animated Landing Page (GSAP)
- ✅ Smooth fade-in animations for hero section
- ✅ Staggered feature card animations on scroll
- ✅ Floating decorative elements with continuous animation
- ✅ Parallax-style scroll effects
- ✅ Smooth transitions between light/dark modes
- ✅ Form validation with error messages
- ✅ Loading states on buttons
- ✅ Social login options (Google, GitHub)
- ✅ Fully responsive design

### 💬 Chat Application
- ✅ Component-based architecture:
  - ChatLayout
  - ConversationList
  - ChatHeader
  - MessageList
  - MessageBubble
  - MessageInput
  - TypingIndicator
- ✅ Dark mode support (persisted in localStorage)
- ✅ Fully responsive (mobile + desktop)
- ✅ Clean message bubbles with avatars and timestamps
- ✅ Group chat support
- ✅ Online status indicators
- ✅ Unread message badges

## Next Steps

1. Install GSAP: `npm install gsap`
2. Run the app: `npm run dev`
3. Visit the landing page and experience the smooth animations
4. Login/Signup to access the chat interface
5. Toggle dark mode to see the smooth theme transitions

## Real-time Messaging + Auth API

This project is configured to use REST endpoints for users and messages.

### Supabase Endpoints Used

- Users: `https://rfrdpejwmjsdzzxyniho.supabase.co/rest/v1/users`
- Messages: `https://rfrdpejwmjsdzzxyniho.supabase.co/rest/v1/messages`

### Environment Variables

Set these in `.env` if you want to override defaults:

```bash
VITE_CHAT_USERS_API=https://rfrdpejwmjsdzzxyniho.supabase.co/rest/v1/users
VITE_CHAT_MESSAGES_API=https://rfrdpejwmjsdzzxyniho.supabase.co/rest/v1/messages
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Backward-compatible fallbacks are still supported:

- `VITE_SUPABASE_USERS_API`
- `VITE_SUPABASE_MESSAGES_API`
- `VITE_SHEETDB_USERS_API`
- `VITE_SHEETDB_MESSAGES_API`
