<div align="center">
  <img src="public/logo.svg" alt="PrepWise Logo" width="80" />
  <h1>PrepWise</h1>
  <p><strong>AI-powered mock interview platform with real-time voice, instant feedback, and personalized scoring</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs" />
    <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" />
    <img src="https://img.shields.io/badge/Firebase-Firestore-orange?logo=firebase" />
    <img src="https://img.shields.io/badge/Vapi-Voice%20AI-purple" />
    <img src="https://img.shields.io/badge/Groq-Llama%203-green" />
    <img src="https://img.shields.io/badge/TailwindCSS-4-38bdf8?logo=tailwindcss" />
  </p>
</div>

---

## 📌 What is PrepWise?

**PrepWise** is a full-stack AI mock interview platform where you can:

- 🎤 **Practice real interviews** using a live AI voice agent that talks to you
- 🧠 **Get personalized questions** generated for your exact role, tech stack, and experience level
- 📊 **Receive instant AI feedback** with category scores, strengths, and areas to improve
- 🔐 **Track your history** — all your interviews and feedback are saved to your profile

No human interviewer needed. PrepWise handles everything from question generation to final evaluation.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎙️ Voice Interview | Real-time AI voice agent conducts the interview using Vapi |
| ⚡ Instant Questions | Groq LLM generates tailored questions based on your role and stack |
| 📋 Smart Feedback | AI evaluates you on 5 categories with scores, comments, strengths, and improvements |
| 🔐 Auth | Secure email/password authentication using Firebase Auth + session cookies |
| 📂 Interview History | All past interviews saved and accessible from your dashboard |
| 🏷️ Tech Stack Icons | Visual tech stack badges displayed on every interview card |
| 📱 Responsive UI | Fully responsive layout for desktop and mobile |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | TailwindCSS 4 + shadcn/ui |
| **Authentication** | Firebase Auth + session cookies |
| **Database** | Firebase Firestore |
| **Voice AI** | Vapi (`@vapi-ai/web`) |
| **Language Model** | Groq — `llama-3.3-70b-versatile` (free tier) |
| **AI SDK** | Vercel AI SDK (`ai`) |
| **Forms** | React Hook Form + Zod |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A [Firebase](https://firebase.google.com) project with Auth and Firestore enabled
- A [Vapi](https://vapi.ai) account with an assistant configured
- A [Groq](https://console.groq.com) API key (free)

### 1. Clone the repository

```bash
git clone https://github.com/abhinay-25/PrepWise.git
cd PrepWise
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in all values in `.env.local`. See [ENV_SETUP.md](./ENV_SETUP.md) for a full guide on where to get each value.

### 4. Set up Firestore indexes

Firestore requires two composite indexes. See [FIRESTORE_INDEXES.md](./FIRESTORE_INDEXES.md) for instructions.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📂 Project Structure

```
ai_mock_interviews/
├── app/
│   ├── (auth)/              # Sign in / Sign up pages
│   ├── (root)/              # Dashboard, Interview, Feedback pages
│   └── api/vapi/generate/   # Vapi webhook endpoint
├── components/              # Agent, AuthForm, InterviewCard, etc.
├── firebase/                # Admin SDK + Client SDK setup
├── lib/
│   ├── actions/             # Server Actions (auth, feedback, interviews)
│   └── vapi.sdk.ts          # Vapi singleton
├── constants/               # feedbackSchema, Vapi config, tech mappings
├── types/                   # Global TypeScript interfaces
└── public/                  # Static assets and tech icons
```

> 📖 For a deep dive into every layer, see [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 🔄 How It Works

```
1. Sign Up / Sign In        →  Firebase Auth creates a secure session cookie

2. Start Interview Setup    →  Vapi voice agent collects your role, stack, and preferences
                               Vapi calls /api/vapi/generate → Groq generates questions
                               Interview saved to Firestore

3. Take the Interview       →  Second Vapi call conducts the actual interview
                               Full transcript collected in real-time

4. View Feedback            →  Transcript sent to Groq for evaluation
                               Feedback (scores, strengths, improvements) saved to Firestore
                               Results displayed on your feedback page
```

---

## 📊 Feedback Categories

After each interview, PrepWise evaluates you on **5 categories**, each scored 0–100:

| Category | What's Evaluated |
|---|---|
| 💬 Communication Skills | Clarity, articulation, structured responses |
| 🧑‍💻 Technical Knowledge | Understanding of key concepts for the role |
| 🧩 Problem Solving | Ability to analyze problems and propose solutions |
| 🤝 Cultural Fit | Alignment with company values and job expectations |
| 🎯 Confidence & Clarity | Confidence in responses, engagement, and presence |

---

## 📄 Documentation

| File | Description |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Full system design, data models, flow diagrams, and 17 interview Q&As |
| [ENV_SETUP.md](./ENV_SETUP.md) | Step-by-step guide to setting up all environment variables |
| [FIRESTORE_INDEXES.md](./FIRESTORE_INDEXES.md) | Required Firestore composite indexes and how to create them |
| [ROADMAP.md](./ROADMAP.md) | Planned features and future improvements |

---

## 🙋 Author

Built by **[@abhinay-25](https://github.com/abhinay-25)**

---

<div align="center">
  <sub>⭐ If you found this useful, give it a star on GitHub!</sub>
</div>
