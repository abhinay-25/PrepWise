# PrepWise — Complete Architecture & Interview Q&A Guide

> **PrepWise** is an AI-powered mock interview platform that conducts real-time voice interviews, evaluates candidates, and saves structured feedback — all without any human involvement.

---

## Table of Contents

1. [High-Level Architecture](#1-high-level-architecture)
2. [Tech Stack Overview](#2-tech-stack-overview)
3. [Project File Structure](#3-project-file-structure)
4. [Layer-by-Layer Architecture](#4-layer-by-layer-architecture)
   - [Frontend (Next.js App Router)](#41-frontend-nextjs-app-router)
   - [Backend (Next.js API Routes)](#42-backend-nextjs-api-routes)
   - [Authentication (Firebase Auth)](#43-authentication-firebase-auth)
   - [Database (Firestore)](#44-database-firestore)
   - [AI Voice Agent (Vapi)](#45-ai-voice-agent-vapi)
   - [AI Language Model (Groq)](#46-ai-language-model-groq)
5. [Complete User Flow (Step-by-Step)](#5-complete-user-flow-step-by-step)
6. [Data Models](#6-data-models)
7. [Environment Variables](#7-environment-variables)
8. [Interview Q&A — Architecture Deep Dive](#8-interview-qa--architecture-deep-dive)

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER'S BROWSER                                 │
│                                                                             │
│   ┌──────────────┐        ┌──────────────┐        ┌────────────────────┐   │
│   │  Auth Pages  │        │  Dashboard   │        │  Interview Page     │   │
│   │  /sign-in    │        │  /           │        │  /interview/[id]   │   │
│   │  /sign-up    │        │              │        │                    │   │
│   └──────┬───────┘        └──────┬───────┘        └────────┬───────────┘   │
└──────────┼────────────────────── ┼────────────────────────┼───────────────┘
           │                       │                         │
           ▼                       ▼                         ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                        NEXT.JS 15 APP ROUTER                                │
│                       (Server + Client Components)                          │
│                                                                             │
│   ┌────────────────────┐    ┌────────────────────┐    ┌───────────────────┐ │
│   │  Server Actions    │    │   API Routes        │    │  Firebase Client  │ │
│   │  auth.action.ts    │    │  /api/vapi/generate │    │  firebase/client  │ │
│   │  general.action.ts │    │                     │    │                   │ │
│   └────────┬───────────┘    └──────────┬──────────┘    └────────┬──────────┘ │
└────────────┼────────────────────────── ┼────────────────────────┼────────────┘
             │                           │                         │
             ▼                           ▼                         ▼
┌────────────────────┐    ┌──────────────────────┐    ┌────────────────────────┐
│  FIREBASE ADMIN    │    │     GROQ AI           │    │  FIREBASE AUTH /       │
│  (Server-side)     │    │  llama-3.3-70b        │    │  FIRESTORE             │
│                    │    │  versatile            │    │  (Client-side)         │
│  - Firestore DB    │    │                       │    │                        │
│  - Auth verify     │    │  - Generate questions │    │  - User sessions       │
│                    │    │  - Generate feedback  │    │  - Real-time data      │
└────────────────────┘    └──────────────────────┘    └────────────────────────┘
                                      ▲
                                      │ triggers
                          ┌───────────┴──────────┐
                          │     VAPI AI AGENT     │
                          │  (Voice Call Platform)│
                          │                       │
                          │  - Collects user info │
                          │  - Calls server tool  │
                          │    /api/vapi/generate  │
                          │  - Conducts interview  │
                          └──────────────────────-┘
```

---

## 2. Tech Stack Overview

| Category | Technology | Purpose |
|---|---|---|
| **Framework** | Next.js 15 (App Router) | Full-stack framework with SSR, Server Components, API Routes |
| **Language** | TypeScript 5 | Type-safe development |
| **Styling** | TailwindCSS 4 | Utility-first CSS framework |
| **UI Components** | shadcn/ui + Radix UI | Accessible, customizable component library |
| **Authentication** | Firebase Auth | Email/password user authentication |
| **Database** | Firestore (Firebase) | NoSQL document database for interviews & feedback |
| **AI Voice Agent** | Vapi AI (`@vapi-ai/web`) | Manages the real-time voice call with the AI interviewer |
| **AI Language Model** | Groq (`llama-3.3-70b-versatile`) | Fast LLM inference for generating questions & feedback |
| **AI SDK** | Vercel AI SDK (`ai`) | Unified interface to call different AI providers |
| **Forms** | React Hook Form + Zod | Form management and schema validation |
| **Date Formatting** | Day.js | Lightweight date utility |
| **Notifications** | Sonner | Toast notification library |
| **Icons** | Lucide React | Icon library |

---

## 3. Project File Structure

```
ai_mock_interviews/
│
├── app/                            # Next.js App Router
│   ├── (auth)/                     # Auth route group (no shared layout)
│   │   ├── sign-in/page.tsx        # Sign In page
│   │   └── sign-up/page.tsx        # Sign Up page
│   │
│   ├── (root)/                     # Main app route group (with navbar)
│   │   ├── layout.tsx              # Root layout (navbar, auth guard)
│   │   ├── page.tsx                # Dashboard / Home page
│   │   └── interview/
│   │       ├── page.tsx            # "Start Interview" page (Vapi setup call)
│   │       └── [id]/
│   │           ├── page.tsx        # Conduct an interview page
│   │           └── feedback/
│   │               └── page.tsx    # View feedback after interview
│   │
│   ├── api/
│   │   └── vapi/
│   │       └── generate/
│   │           └── route.ts        # Vapi webhook: generates interview from tool call
│   │
│   ├── globals.css                 # Global styles
│   └── layout.tsx                  # Root HTML layout (fonts, providers)
│
├── components/                     # Reusable UI components
│   ├── Agent.tsx                   # Core voice call component (manages Vapi lifecycle)
│   ├── AuthForm.tsx                # Shared sign-in/sign-up form
│   ├── DisplayTechIcons.tsx        # Renders tech stack icons on interview cards
│   ├── FormField.tsx               # Reusable controlled form field
│   ├── InterviewCard.tsx           # Interview card on dashboard
│   └── ui/                         # shadcn/ui base components (Button, Label, etc.)
│
├── firebase/
│   ├── admin.ts                    # Firebase Admin SDK (server-side: Firestore, Auth verify)
│   └── client.ts                   # Firebase Client SDK (browser: Auth sign-in/up)
│
├── lib/
│   ├── actions/
│   │   ├── auth.action.ts          # Server actions: sign in, sign up, get current user
│   │   └── general.action.ts       # Server actions: createFeedback, getInterviews
│   ├── utils.ts                    # Helper utilities (cn, getRandomCover, etc.)
│   └── vapi.sdk.ts                 # Vapi SDK singleton (browser-only)
│
├── constants/
│   └── index.ts                    # feedbackSchema (Zod), Vapi interviewer config, mappings
│
├── types/
│   └── index.d.ts                  # Global TypeScript type definitions
│
├── public/                         # Static assets (images, tech icons)
├── .env.local                      # Environment variables (never committed)
├── next.config.ts                  # Next.js configuration
└── package.json
```

---

## 4. Layer-by-Layer Architecture

### 4.1 Frontend (Next.js App Router)

PrepWise uses the **Next.js App Router**, mixing **Server Components** (default) and **Client Components** (`"use client"`).

#### Route Groups
- **`(auth)`** — Pages that don't need the main navbar. Contains `sign-in` and `sign-up`.
- **`(root)`** — Pages that need the authenticated navbar layout.

#### Key Pages

| Page | Type | Responsibility |
|---|---|---|
| `/` (Dashboard) | Server Component | Fetches user's past interviews and available ones from Firestore |
| `/interview` | Client Component | Hosts the `Agent` component in `"generate"` mode to create a new interview |
| `/interview/[id]` | Server/Client | Hosts the `Agent` component in `"interview"` mode to conduct the actual interview |
| `/interview/[id]/feedback` | Server Component | Fetches and displays the AI-generated feedback report |

#### Core Component: `Agent.tsx`

This is the heart of the entire interview experience. It:

1. **Manages the Vapi call lifecycle** via event listeners (`call-start`, `call-end`, `speech-start`, `speech-end`, `message`).
2. **Collects transcript messages** in real-time from the Vapi `message` event.
3. **On call end**, it automatically calls the `createFeedback` server action with the full transcript.
4. **Navigates** the user to the feedback page once feedback is saved.

```
Agent Modes:
  type="generate" → Starts Vapi with the NEXT_PUBLIC_VAPI_ASSISTANT_ID (setup call)
                    Passes { username, userid } as variable values to Vapi
                    After call ends → redirects to Dashboard

  type="interview" → Starts Vapi with the local interviewer config from constants/
                     Passes { questions } as variable values to Vapi
                     After call ends → calls createFeedback() → redirects to /feedback
```

---

### 4.2 Backend (Next.js API Routes)

#### `/api/vapi/generate` — The Vapi Webhook

This is the server-side endpoint that Vapi calls when the user finishes the setup call.

**Flow:**
1. Vapi sends a `POST` request in a specific tool-call format:
   ```json
   {
     "message": {
       "type": "tool-calls",
       "toolCallList": [{
         "id": "call_xxx",
         "function": {
           "name": "generate_interview",
           "arguments": { "role": "...", "level": "...", ... }
         }
       }]
     }
   }
   ```
2. The route extracts these arguments.
3. Calls Groq (`llama-3.3-70b-versatile`) to generate an array of interview questions.
4. Saves the interview document to Firestore (`interviews` collection).
5. Returns a success result to Vapi so the voice agent knows to proceed.

#### Server Actions (`lib/actions/`)

Server Actions are Next.js functions that run **exclusively on the server** but can be called directly from React components without a manual `fetch()`.

| Action | File | What it does |
|---|---|---|
| `signIn` | `auth.action.ts` | Authenticates the user with Firebase, creates a session cookie |
| `signUp` | `auth.action.ts` | Registers the user with Firebase Auth and Firestore |
| `signOut` | `auth.action.ts` | Clears the session cookie |
| `getCurrentUser` | `auth.action.ts` | Reads session cookie → verifies Firebase token → returns user data |
| `createFeedback` | `general.action.ts` | Calls Groq to evaluate the transcript → saves feedback to Firestore |
| `getInterviewsByUserId` | `general.action.ts` | Queries Firestore for user's past interviews |
| `getLatestInterviews` | `general.action.ts` | Queries Firestore for all available interviews (not created by this user) |

---

### 4.3 Authentication (Firebase Auth)

PrepWise uses a **dual SDK approach** for security:

| SDK | Location | Used for |
|---|---|---|
| **Firebase Client SDK** | `firebase/client.ts` | `signInWithEmailAndPassword`, `createUserWithEmailAndPassword` (browser) |
| **Firebase Admin SDK** | `firebase/admin.ts` | `verifySessionCookie`, `createSessionCookie`, Firestore queries (server) |

**Auth Flow:**
```
1. User submits form → Firebase Client SDK authenticates in browser
2. Client gets an idToken from Firebase
3. idToken is sent to a Server Action
4. Server Action uses Firebase Admin SDK to create a server-side session cookie
5. Cookie is stored in the browser (httpOnly, secure)
6. Every protected page reads the cookie and verifies it via Admin SDK
```

This approach is more secure than storing tokens in localStorage because cookies are not accessible to JavaScript (httpOnly).

---

### 4.4 Database (Firestore)

Firestore is a NoSQL document database. PrepWise uses two top-level collections:

#### `interviews` Collection
```
interviews/{interviewId}
  ├── userId: string          # Firebase Auth UID of the creator
  ├── role: string            # e.g., "Frontend Developer"
  ├── type: string            # "Technical" | "Behavioral" | "Mixed"
  ├── level: string           # "Junior" | "Mid-Level" | "Senior"
  ├── techstack: string[]     # e.g., ["React", "TypeScript"]
  ├── questions: string[]     # AI-generated interview questions
  ├── finalized: boolean      # true once interview is ready
  ├── coverImage: string      # Random company logo (from public/)
  └── createdAt: string       # ISO timestamp
```

#### `feedback` Collection
```
feedback/{feedbackId}
  ├── interviewId: string     # Reference to the interview
  ├── userId: string          # Firebase Auth UID
  ├── totalScore: number      # 0-100 overall score
  ├── categoryScores: Array   # Array of { name, score, comment }
  │   ├── { name: "Communication Skills", score: 80, comment: "..." }
  │   ├── { name: "Technical Knowledge", score: 75, comment: "..." }
  │   ├── { name: "Problem Solving", score: 70, comment: "..." }
  │   ├── { name: "Cultural Fit", score: 85, comment: "..." }
  │   └── { name: "Confidence and Clarity", score: 90, comment: "..." }
  ├── strengths: string[]
  ├── areasForImprovement: string[]
  ├── finalAssessment: string
  └── createdAt: string
```

**Required Composite Indexes:**
- `interviews`: `userId ASC` + `createdAt DESC`
- `interviews`: `finalized ASC` + `createdAt DESC` + `userId DESC`

---

### 4.5 AI Voice Agent (Vapi)

**Vapi** is a voice AI platform that manages the real-time phone/browser call experience. It runs entirely on Vapi's cloud servers.

#### Two Vapi Assistants Used:

**1. Setup Assistant** (`NEXT_PUBLIC_VAPI_ASSISTANT_ID`) — The "interview generator"
- Configured in the Vapi Dashboard
- Greets the user, asks for name, role, tech stack, years of experience, etc.
- Once it has all info, it calls the **`generate_interview` server tool**, which sends a POST to your `/api/vapi/generate` endpoint
- After the tool call succeeds, it tells the user their interview is ready

**2. Interviewer Assistant** (inline config in `constants/index.ts`) — The "actual interviewer"
- Configured locally in your code and passed to Vapi at runtime
- Receives the pre-generated `questions` list as a variable
- Conducts the interview question by question
- The transcript is collected client-side in `Agent.tsx`

#### Vapi Event Lifecycle:
```
vapi.start() → "call-start" event → "speech-start"/"speech-end" events (during call)
             → "message" events (transcript chunks arrive)
             → "call-end" event → Agent.tsx calls createFeedback()
```

---

### 4.6 AI Language Model (Groq)

PrepWise uses **Groq** with Meta's **`llama-3.3-70b-versatile`** model for two AI tasks:

| Task | When | How |
|---|---|---|
| **Question Generation** | After setup call | `generateText` in `/api/vapi/generate` — returns a JSON array of questions |
| **Feedback Generation** | After interview call | `generateText` in `general.action.ts` — returns a JSON feedback object |

Both use `generateText` (not `generateObject`) because Groq's free tier models don't support `json_schema` structured output enforcement. Instead, we prompt the model with a strict JSON format instruction and `JSON.parse()` the response.

---

## 5. Complete User Flow (Step-by-Step)

```
┌──────────────────────────────────────────────────────────┐
│  PHASE 1: AUTHENTICATION                                  │
│                                                          │
│  1. User visits /sign-up or /sign-in                     │
│  2. Submits form → Firebase Client SDK authenticates     │
│  3. Server Action creates a session cookie               │
│  4. User is redirected to Dashboard (/)                  │
└──────────────────────────┬───────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────┐
│  PHASE 2: INTERVIEW SETUP (Voice Call #1)                 │
│                                                          │
│  1. User clicks "Start an Interview"                     │
│  2. Navigates to /interview                              │
│  3. User clicks "Call" → Agent.tsx initializes Vapi      │
│  4. Vapi connects → AI voice agent speaks                │
│  5. Agent asks: role, experience, tech stack, type, qty  │
│  6. Vapi calls generate_interview tool → POST /api/vapi/generate │
│  7. Server generates questions via Groq                  │
│  8. Interview document saved to Firestore                │
│  9. Vapi tells user: "Interview is ready!"               │
│  10. Call ends → User redirected to Dashboard            │
└──────────────────────────┬───────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────┐
│  PHASE 3: TAKING THE INTERVIEW (Voice Call #2)            │
│                                                          │
│  1. User sees interview card on Dashboard                │
│  2. Clicks "Take Interview" → navigates to /interview/[id] │
│  3. User clicks "Call" → Agent.tsx starts Vapi           │
│  4. Vapi receives the questions list from code           │
│  5. AI voice agent conducts the interview                │
│  6. Transcript messages collected in real-time           │
│  7. User clicks "End" or call finishes naturally         │
└──────────────────────────┬───────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────┐
│  PHASE 4: FEEDBACK GENERATION & DISPLAY                   │
│                                                          │
│  1. Call end event fires in Agent.tsx                    │
│  2. createFeedback() Server Action is called             │
│  3. Transcript sent to Groq for evaluation               │
│  4. Groq returns scores + comments + strengths           │
│  5. Feedback saved to Firestore                          │
│  6. User redirected to /interview/[id]/feedback          │
│  7. Feedback page fetches and displays the report        │
└──────────────────────────────────────────────────────────┘
```

---

## 6. Data Models

### TypeScript Types (`types/index.d.ts`)

```typescript
interface Interview {
  id: string;
  role: string;
  level: string;
  questions: string[];
  techstack: string[];
  createdAt: string;
  userId: string;
  type: string;
  finalized: boolean;
}

interface CreateFeedbackParams {
  interviewId: string;
  userId: string;
  transcript: { role: string; content: string }[];
  feedbackId?: string;
}

interface User {
  name: string;
  email: string;
  id: string;
}

interface AgentProps {
  userName: string;
  userId?: string;
  interviewId?: string;
  feedbackId?: string;
  type: "generate" | "interview";
  questions?: string[];
}
```

---

## 7. Environment Variables

```bash
# ─────────────────────────────────────────────────
# VAPI - Voice AI Platform
# ─────────────────────────────────────────────────
NEXT_PUBLIC_VAPI_WEB_TOKEN=          # Browser SDK auth token (public)
NEXT_PUBLIC_VAPI_ASSISTANT_ID=       # ID of your setup assistant on Vapi dashboard

# ─────────────────────────────────────────────────
# GROQ - AI Language Model
# ─────────────────────────────────────────────────
GROQ_API_KEY=                        # API key from console.groq.com

# ─────────────────────────────────────────────────
# FIREBASE - Client SDK (browser)
# ─────────────────────────────────────────────────
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# ─────────────────────────────────────────────────
# FIREBASE ADMIN SDK (server-side only)
# ─────────────────────────────────────────────────
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=                # Wrap in quotes: "-----BEGIN PRIVATE KEY-----\n..."

# ─────────────────────────────────────────────────
# APP
# ─────────────────────────────────────────────────
NEXT_PUBLIC_BASE_URL=                # e.g., https://your-ngrok-url.ngrok-free.dev
```

---

## 8. Interview Q&A — Architecture Deep Dive

Below are the most likely technical interview questions about this project, with complete, confident answers.

---

### 🔹 Next.js & Architecture

**Q1: Why did you use Next.js App Router instead of the Pages Router?**

> **A:** The App Router gives us Server Components by default, which means data fetching happens on the server without client-side JavaScript. For example, the Dashboard (`page.tsx`) fetches both the user's interviews and available interviews in a single `Promise.all` without any `useEffect` or loading states. It also supports Server Actions, which let us call database functions directly from components without building separate API endpoints for each operation.

---

**Q2: What is a Server Action and how is it different from an API Route?**

> **A:** A Server Action is a function marked with `"use server"` that runs exclusively on the server but can be imported and called directly from a React component like a normal function. The key difference is that you don't need to manually `fetch()` a URL — Next.js handles the client-server communication for you automatically. In PrepWise, `createFeedback` in `general.action.ts` is a Server Action — `Agent.tsx` calls it directly, but it runs on the server and has access to Firestore and the Groq API. An API Route (`route.ts`) is a traditional HTTP endpoint that accepts GET/POST requests from any client, including external services like Vapi.

---

**Q3: Why do you have both a Server Action and an API Route?**

> **A:** We need both because they serve different purposes. The API Route (`/api/vapi/generate`) exists because it needs to receive HTTP POST requests from an external third-party service (Vapi's cloud servers). External services can't call Server Actions — they need a real URL. The Server Action (`createFeedback`) is used internally by our React component — it's never called by an external service, so a Server Action is cleaner and more direct.

---

**Q4: What is the purpose of route groups like `(auth)` and `(root)` in Next.js?**

> **A:** Route groups (folders with parentheses) let you organize routes without affecting the URL path. In PrepWise, `(root)` has its own `layout.tsx` that includes the navigation bar and checks for authentication. `(auth)` has no shared layout, so the sign-in and sign-up pages render without the navbar. This way, the URL for the dashboard is just `/` and not `/root/`, keeping URLs clean while still having separate layout logic.

---

### 🔹 Firebase & Authentication

**Q5: Why do you use both Firebase Client SDK and Firebase Admin SDK?**

> **A:** The two SDKs serve different security roles. The **Client SDK** runs in the browser and is safe to expose — it handles user-facing operations like `signInWithEmailAndPassword`. The **Admin SDK** runs only on the server with a service account private key that has full, unrestricted database access — it bypasses all security rules. We use Admin SDK for session cookie verification (`verifySessionCookie`), Firestore queries that must be trusted, and other server-side tasks. Mixing them up (e.g., using Admin SDK in the browser) would be a serious security vulnerability.

---

**Q6: Why do you use session cookies instead of localStorage for auth tokens?**

> **A:** Session cookies with `httpOnly: true` cannot be read or stolen by JavaScript running in the browser, which protects against XSS (Cross-Site Scripting) attacks. If we stored the Firebase ID token in localStorage, any malicious script injected into the page could steal the token and impersonate the user. Session cookies are automatically sent with every request to the server, so we can verify the user's identity on every page load server-side without the client doing anything.

---

**Q7: What is a Composite Index in Firestore and why did you need one?**

> **A:** Firestore requires a composite index whenever a query filters on one field AND orders by a different field at the same time. In PrepWise, we query: `WHERE userId == X ORDER BY createdAt DESC`. This involves two different fields, so Firestore cannot use its default single-field indexes — it needs a pre-built composite index for that exact combination. Without it, Firestore returns a `FAILED_PRECONDITION` error. You create them in the Firebase Console, and Firestore actually generates the exact creation link in the error message itself.

---

### 🔹 Vapi & AI Voice

**Q8: What is Vapi and how does it fit into the architecture?**

> **A:** Vapi is a Voice AI platform that manages real-time telephone/browser-based voice conversations with an AI assistant. In PrepWise, Vapi handles everything related to the voice call — audio streaming, speech-to-text transcription, text-to-speech response, and conversation management. Our application code only needs to: (1) initialize the Vapi SDK with our token, (2) start a call with our assistant ID, (3) listen to events like `call-end` and `message` to collect the transcript.

---

**Q9: How does Vapi trigger the interview generation on your server?**

> **A:** We configure a **Server Tool** in the Vapi Dashboard called `generate_interview`. When the Vapi voice assistant finishes collecting user preferences during the setup call, it automatically triggers this tool. Vapi then sends an HTTP POST request to our server's URL (`/api/vapi/generate`) with a specific JSON payload containing the `toolCallList` array and the function arguments the AI collected from the conversation. Our server processes these arguments, calls Groq to generate questions, saves to Firestore, and responds to Vapi with a success result.

---

**Q10: How do you collect the interview transcript from Vapi?**

> **A:** In `Agent.tsx`, we listen to the `message` event on the Vapi SDK instance. When the `message.type === "transcript"` and `message.transcriptType === "final"`, it means a complete utterance has been spoken (as opposed to partial, in-progress transcriptions). We extract the `role` (either `"user"` or `"assistant"`) and the `content` text, and push it into a React state array called `messages`. By the time the call ends, `messages` contains the full back-and-forth conversation which we pass to `createFeedback`.

---

### 🔹 Groq & AI SDK

**Q11: Why did you switch from Google Gemini to Groq?**

> **A:** Google's Gemini API enforces strict rate limits on its free tier, including a `limit: 0` for certain quotas that means zero requests are allowed (common in restricted regions). Groq offers a genuinely generous free tier with no credit card required. We also chose Groq because it runs Meta's Llama 3 models which are extremely fast for inference — often 10x faster than competing providers — which matters for a real-time interview experience where the user expects quick responses.

---

**Q12: Why do you use `generateText` instead of `generateObject` for structured JSON output?**

> **A:** The Vercel AI SDK's `generateObject` enforces structured output by using the `response_format: json_schema` feature in the API request. Unfortunately, not all Groq models support this feature. When we tried it, Groq returned a 400 error: "This model does not support response format `json_schema`". Instead, we use `generateText` but include a very strict instruction in the prompt telling the model exactly what JSON structure to return and to include nothing else. We then call `JSON.parse()` on the result.

---

**Q13: What is the Vercel AI SDK and why use it instead of calling Groq directly?**

> **A:** The Vercel AI SDK (`ai` package) is a provider-agnostic abstraction layer for calling AI models. Instead of writing Groq-specific HTTP request code, we write `generateText({ model: groq("llama-3.3-70b-versatile"), prompt: "..." })`. If we ever want to switch back to Gemini or try OpenAI, we only change one line — the `model` argument. The rest of the code stays identical. It also handles retries, streaming, error formatting, and type safety automatically.

---

### 🔹 TypeScript & Code Quality

**Q14: How does Zod fit into the project?**

> **A:** Zod is a TypeScript-first schema validation library. In PrepWise it's used in two places: (1) The `feedbackSchema` in `constants/index.ts` defines the exact shape of a feedback object using `z.tuple()` and `z.literal()` to ensure each category name is exactly right. (2) React Hook Form uses Zod resolvers to validate the sign-in/sign-up forms before submission. Zod gives us runtime validation in addition to TypeScript's compile-time type checking.

---

**Q15: Why is the Vapi SDK initialized as a singleton in `vapi.sdk.ts`?**

> **A:** Vapi's SDK manages a WebSocket connection to their voice infrastructure. If we created a new `Vapi` instance every time a component re-rendered, we'd create multiple parallel connections causing audio problems, duplicate events, and memory leaks. By using a module-level variable (`vapiInstance`) and only creating one instance if it doesn't already exist, we guarantee exactly one connection per browser session. We also guard against server-side execution with `typeof window === "undefined"` since Vapi requires browser APIs.

---

### 🔹 General Software Design

**Q16: How would you scale this application?**

> **A:** Several improvements could handle production scale:
> - **Firestore Security Rules**: Currently using Admin SDK which bypasses rules. Adding proper client-side security rules would enforce data ownership.
> - **Edge Runtime**: Move Server Actions to the Edge runtime for lower latency globally.
> - **Caching**: Use Next.js `unstable_cache` or `revalidatePath` for the interview lists to avoid querying Firestore on every page load.
> - **Queue for AI calls**: Wrap Groq calls in a queue (e.g., BullMQ + Redis) to handle rate limits gracefully instead of failing.
> - **Streaming feedback**: Use `streamText` from the AI SDK to stream feedback generation to the client progressively instead of waiting for the full response.

---

**Q17: What would you improve or add if you had more time?**

> **A:**
> - **Real-time transcription display** during the interview (show live subtitles).
> - **Interview history search & filter** by role, date, or score.
> - **Progress tracking dashboard** showing score improvement over time with charts.
> - **Custom question banks** where users can add their own questions.
> - **Shareable feedback reports** with a public link.
> - **Multi-language support** for non-English interviews.
> - **Email notifications** when an interview/feedback is ready.

---

*This document was auto-generated based on the actual codebase of PrepWise as of the last architecture session.*
