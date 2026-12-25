# Campfire

A social wellness application that combines personal
movement plans, shared check-ins, and supportive communities.

## The Problem

Traditional fitness applications often focus on individual
performance and competition. Campfire explores a more
supportive, flexible experience for users.

## Features

- Shared squad campfire
- Anonymous session authentication
- Private squad invitation codes
- Adaptive movement suggestions
- Meal photo journal
- Progress dashboard
- Live squad cheers
- On-device camera motion detection
- Database-backed rate limiting

## Technology Stack

- Next.js
- TypeScript
- Tailwind CSS
- Supabase
- PostgreSQL
- Browser MediaDevices API
- Canvas API

## Run Locally

Install dependencies:

```bash
npm install
```

Configure a local `.env.local` file:

```env
SUPABASE_URL=your_project_url
SUPABASE_SECRET_KEY=your_server_key
```

Start the application:

```bash
npm run dev
```

Open http://localhost:3000.

## Privacy and Security

- Camera frames are processed locally.
- Photos remain in browser storage.
- Secret keys are used only on the server.
- Sessions use HttpOnly cookies and hashed tokens.
- Database tables use Row Level Security.
- Squad cheers accept predefined messages only.

## Current Limitations

- Movement recommendations use rule-based logic.
- Motion detection uses camera frame differences,
  not AI pose estimation.
- The meal journal supports one editable saved entry.
- Full activity history is not implemented.
- Security controls are designed for a prototype.

## Vision

Campfire makes wellness more supportive by connecting
personal wellbeing with shared community experiences.