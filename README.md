# SCRIPT ENGINE — Next-Gen AI Screenplay & Film Production Platform

> **Where Stories Begin. AI Brings Them to Life.**

Script Engine is a complete, production-ready full-stack web application designed for screenwriters, directors, filmmakers, and creative production teams.

---

## Features & Subsystems

1. **Cinematic 7-Stage Logo Intro**:
   - Canvas particle energy field & alpha keying engine.
   - Smooth transition into the platform once loading completes.
   - Replay Intro support on demand.

2. **Full Authentication Suite**:
   - Signup, Login, Password Reset, JWT Token authorization, persistent session context.

3. **Workspace & Project Management**:
   - Dashboard with Recents, Favorites, Templates, and Soft-delete Trash Bin recovery system.
   - Project creation modal (Title, Logline, Genre, Format, Target Duration).

4. **Industry Screenplay Editor**:
   - Formatting elements (`INT./EXT.`, Action, Character, Dialogue, Parenthetical, Transition, Shot).
   - Real-time debounced autosave to MongoDB ("Saving..." → "Autosaved").
   - Word count, estimated page count, zoom scaling, and scene outline tree.

5. **AI Co-pilot Writing Tools**:
   - Logline Generator, Synopsis Generator, Next Scene Continuer, Dialogue Polisher, Plot Twist Generator, Shot List Generator.

6. **Subsystem Workspace**:
   - **Scene Manager**: Create, edit, delete, and reorder scenes.
   - **Character Profiles**: Archetypes, goals, conflicts, and AI character generation.
   - **Story Beat Sheet**: Act I, Act II, Act III plot beat mapping.
   - **Notes Board**: Create, edit, pin, and search project notes.
   - **Export Studio**: Formatted PDF and TXT file exports.
   - **Project Sharing**: Encrypted token share links with View-Only or Edit permission controls.
   - **Support & FAQ Center**: Ticket submission and help center.
   - **Global Search**: Instant debounced search across projects, scenes, characters, and notes.

---

## Tech Stack

- **Frontend**: React, Vite, React Router v6, Lucide Icons, Framer Motion, Context API.
- **Backend**: Node.js, Express.js REST API.
- **Database**: MongoDB + Mongoose (with built-in memory engine fallback).
- **Security**: JWT tokens, bcryptjs password hashing.

---

## Setup & Running Instructions

### 1. Install Dependencies

In the root workspace directory:
```bash
npm install
```

In the backend directory:
```bash
cd server
npm install
```

### 2. Configure Environment Variables

Create `.env` inside `server/` or root based on `.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/script-engine
JWT_SECRET=script-engine-secret-key-cinema-ai-2026
```

### 3. Start Backend API Server

```bash
cd server
npm run dev
```

API Server Health Check: `http://localhost:5000/api/health`

### 4. Start Frontend Web Client

```bash
npm run dev
```

App URL: `http://localhost:3000` (or `http://localhost:5173`)

---

## Seed Demo Data

To populate demo scripts, characters, scenes, and templates into the database:
```bash
cd server
npm run seed
```
