# PrepWise — Interview Questions & Answers

> **How to use this:** Read each answer out loud a few times. Don't memorize word for word — internalize the key points and speak naturally. The format is written the way you should *say it* in an interview, not academic writing.

---

## Q1. Walk me through the complete architecture of PrepWise, start to finish.

**How to answer:**

> "Sure. PrepWise is a full-stack application built on Next.js 15 with the App Router. I'll walk you through it end to end.
>
> When a user signs up, their credentials go through Firebase Auth. Instead of storing the Firebase ID token in localStorage, I exchange it server-side for a session cookie using the Firebase Admin SDK. That cookie is httpOnly, so it's protected against XSS attacks.
>
> Once logged in, the user lands on the dashboard. All the data fetching there happens in a Server Component — no useEffect, no loading spinners. The page queries Firestore directly on the server and renders everything pre-fetched.
>
> When the user wants to create an interview, they click 'Start an Interview' and a Vapi voice call begins. Vapi's AI agent asks them questions — what role, what tech stack, what experience level, how many questions they want. Once it has all that information, Vapi triggers a server tool I configured called `generate_interview`. That tool sends a POST request to my Next.js API route at `/api/vapi/generate`. On the server, I call Groq — specifically the `llama-3.3-70b-versatile` model — to generate a tailored set of interview questions. Those questions get saved to Firestore along with all the interview metadata.
>
> For the actual interview, the user starts a second Vapi call. This time I pass the pre-generated questions directly to the Vapi assistant as variables. The AI conducts the interview. On the client side, I'm listening to Vapi's `message` events to collect the live transcript.
>
> When the call ends, I pass the full transcript to a Server Action called `createFeedback`. It calls Groq again, this time asking it to evaluate the candidate across five categories — Communication, Technical Knowledge, Problem Solving, Cultural Fit, and Confidence — and return a structured score object. That feedback gets saved to Firestore, and the user is automatically redirected to their feedback page."

**Key points to hit:**
- Next.js App Router + Server Components
- Firebase Auth + httpOnly session cookie (not localStorage)
- Vapi for voice calls — two separate calls (setup + interview)
- Groq for question generation AND feedback evaluation
- Firestore for storing interviews and feedback
- Server Actions for server-side DB operations

---

## Q2. Why did you choose Vapi instead of building the STT/TTS pipeline yourself?

**How to answer:**

> "Honestly, the scope of building a production-grade STT/TTS pipeline from scratch is massive. You'd need to handle audio capture from the browser, WebRTC streaming, a speech-to-text service like Deepgram or Whisper, manage the conversation turn-taking logic, feed transcripts to an LLM, and then convert the LLM's response back to speech using something like ElevenLabs or Google TTS — all with sub-second latency. That's essentially a full product on its own.
>
> Vapi abstracts all of that into a single SDK. I call `vapi.start()` with my assistant configuration and it handles the full audio pipeline. For a project like PrepWise where the core value is the interview experience and AI feedback — not the audio infrastructure — that was absolutely the right trade-off.
>
> What I built on top of Vapi is the interview logic: the custom assistant configuration, the server tool integration so Vapi can trigger my backend, the transcript event handling, and the entire feedback pipeline. Vapi handles the plumbing, I built the application."

**Key points:**
- STT/TTS pipeline is complex (WebRTC, Deepgram/Whisper, ElevenLabs, turn-taking)
- Vapi abstracts the audio infrastructure
- Correct trade-off: focus on interview logic and AI feedback, not audio plumbing
- You still built real things: server tool integration, feedback pipeline, transcript handling

---

## Q3. What does "turn-taking" speech-to-text actually mean, and how does it differ from basic silence-detection?

**How to answer:**

> "Basic silence detection is literally just: 'I haven't heard audio for X milliseconds, so the person must be done talking.' That's fragile. Someone pauses to think for two seconds and the system cuts them off.
>
> Turn-taking is smarter. It combines multiple signals — acoustic signals like silence duration, yes, but also linguistic signals. Is the sentence grammatically complete? Did the speaker's intonation go down, indicating a statement ending? Did they use a phrase that signals they're handing the floor back — like ending with a question? Prosodic cues like pitch, rhythm, and energy all factor in.
>
> In practice for PrepWise, Vapi handles all of this. It uses a combination of end-of-utterance detection and context-aware models to decide when the user has genuinely finished speaking before the AI responds. The reason this matters in an interview context is that candidates often pause mid-sentence to collect their thoughts. A bad system would constantly interrupt them, which destroys the interview experience."

**Key points:**
- Basic silence detection = timer-based, fragile
- Turn-taking = acoustic + linguistic + prosodic signals
- Vapi handles this internally
- Why it matters: candidates pause to think, bad detection = constant interruptions

---

## Q4. How did you achieve sub-500ms latency? How did you measure it?

**How to answer — be honest:**

> "I want to be straightforward here. I didn't instrument the system specifically to measure and achieve a sub-500ms benchmark. That kind of latency comes from the underlying infrastructure — Vapi's voice processing pipeline, Groq's inference speed, and the fact that Groq is specifically optimized for fast LLM inference using custom hardware. Groq can do token generation at dramatically higher throughput than standard GPU setups.
>
> What I did optimize is the architecture to avoid unnecessary latency. The question generation and feedback generation both happen server-side with direct Groq API calls — there are no intermediate services. My Firestore queries are simple document reads and writes, not complex aggregations. The feedback flow is: call ends → transcript immediately passed to Groq → result saved to Firestore → redirect. There's no polling or waiting.
>
> If I were to measure end-to-end latency precisely, I'd log timestamps at: Vapi call-end event, start of Groq API call, end of Groq API call, and Firestore write completion. Then track the p50, p95, and p99 of those deltas in production."

**Key points:**
- Be honest — don't claim you measured sub-500ms if you didn't
- Groq's speed is by design (custom inference hardware)
- Your architectural choices avoid latency: direct API calls, no polling, simple Firestore ops
- Show you know HOW to measure it (timestamps, p50/p95/p99)

---

## Q5. What exactly happens in your "multi-stage agentic pipeline" — what makes it agentic rather than a single API call?

**How to answer:**

> "The pipeline has two distinct AI-driven stages that depend on each other, and each stage makes decisions that shape the next.
>
> Stage one is the setup call. The Vapi AI agent has a goal — collect specific information from the user. But it's not a form. It's a conversation. The agent decides how to ask follow-up questions, how to handle vague answers like 'I know some React' versus 'I'm a senior React engineer,' and when it has enough information to proceed. It then autonomously triggers a server tool call to generate the interview. That's an agent behavior — it decides when to take an action.
>
> Stage two is the interview itself. The AI interviewer receives the questions but doesn't just read them in order robotically. It adapts based on responses. If an answer is vague, it asks a follow-up. It manages the pacing and tone of the conversation.
>
> Stage three is the feedback. The transcript is passed to the LLM which evaluates it across five dimensions and produces structured scores. It has to reason about what was said, not just keyword-match.
>
> What makes this 'agentic' rather than a single call is that each stage uses an AI that is making contextual decisions, and the output of one stage feeds as structured context into the next."

**Key points:**
- Stage 1: Vapi agent collects info, decides when to trigger tool
- Stage 2: AI interviewer adapts based on responses
- Stage 3: LLM reasons over full transcript for scoring
- Agentic = each AI makes contextual decisions, not just input-output

---

## Q6. How did you structure your prompts to get consistent, structured questions back?

**How to answer:**

> "This was an area I iterated on quite a bit. The initial approach was just asking the LLM to generate questions and hoping it returned a clean JSON array. That was unreliable — sometimes it'd wrap things in markdown code blocks, sometimes add explanatory text, sometimes return inconsistent formatting.
>
> The final prompt has a few key elements. First, I tell the model explicitly who it is and what it's generating. Second, I give it all the context it needs: the role, experience level, tech stack, question type, and count. Third — and this is the important part — I add a CRITICAL INSTRUCTION section that says: 'Return ONLY a valid JSON array of strings. Do NOT return markdown formatting, backticks, or explanatory text.' I even give it a concrete example of the exact output format.
>
> The reason I use that explicit phrasing — 'CRITICAL INSTRUCTION' in caps — is that LLMs pay more attention to forcefully stated instructions. And by providing an example of the exact output format, I reduce ambiguity about what 'return only JSON' means.
>
> Then on the server side, I `JSON.parse()` the result. If that throws, the error is caught and returned as a 500 to the caller. In production I'd add a retry with a more explicit prompt, but for this project the strict prompt alone gives highly consistent output."

**Key points:**
- Iterated from simple prompt → unreliable → structured prompt
- Role + context + explicit "CRITICAL INSTRUCTION" + example output format
- JSON.parse() with error handling
- Would add retry in production

---

## Q7. Why WebSockets instead of REST or polling for the transcript rendering?

**How to answer:**

> "The transcript is a real-time stream of data — new utterances arrive every few seconds throughout the call. If I used polling, I'd be making HTTP requests every N seconds asking 'is there anything new?' That's wasteful and introduces latency proportional to the polling interval.
>
> With REST you'd have to continuously re-fetch the transcript. Even at one-second polling, that's 60 requests per minute per user just for transcript updates, and the user still sees up to one second of lag per new line.
>
> WebSockets give you a persistent bidirectional connection. The server pushes data to the client the moment it's available — no polling, no wasted requests, minimal latency. For a live interview transcript where every word matters and the user should feel the conversation happening in real time, WebSockets are the right tool.
>
> In practice, Vapi's SDK manages the WebSocket connection internally. On my side, I listen to the `message` event on the Vapi instance. Every time a final transcript comes in, I append it to my React state and the UI re-renders immediately. I didn't have to build the WebSocket infrastructure myself — Vapi provides it."

**Key points:**
- Polling = wasteful, latency, unnecessary requests
- REST = same problem, N-second lag
- WebSockets = persistent connection, server pushes instantly
- Vapi manages the WS internally, you listen via the `message` event

---

## Q8. What data do you store in Firebase, and why Firebase over another database?

**How to answer:**

> "I store two collections in Firestore. The `interviews` collection has documents with the role, experience level, tech stack, question list, cover image, creation timestamp, user ID, and a `finalized` boolean. The `feedback` collection has the interview ID, user ID, total score, category scores as an array of objects, strengths list, areas for improvement list, and a final assessment paragraph.
>
> For user data, Firebase Auth handles that separately — names, emails, UIDs — so I don't duplicate that in Firestore.
>
> Why Firebase? A few reasons. First, the Auth + Firestore combo is tightly integrated — I can use the UID from Auth directly as a foreign key in Firestore without any extra setup. Second, Firestore's real-time capabilities are genuinely useful for a project where I might want to push updates to a client without polling. Third, for a project at this scale, Firebase's free tier is very generous. Fourth, I'm already familiar with it, which reduces implementation risk.
>
> If I were scaling this to a much larger system with complex relational queries, I'd probably move to PostgreSQL on Supabase or PlanetScale. Firestore's query model has limitations — it requires composite indexes for multi-field queries, and you can't do JOIN-style operations. But for this use case — two collections with simple document reads and writes — it's a perfect fit."

**Key points:**
- `interviews` collection: role, stack, questions, userId, finalized, coverImage, createdAt
- `feedback` collection: scores, strengths, improvements, finalAssessment
- Firebase: Auth integration, real-time, generous free tier
- Honest trade-off: Postgres/Supabase for complex relational queries at scale

---

## Q9. How does the feedback/scoring system work?

**How to answer:**

> "At the end of the interview, I have the full transcript — every exchange between the AI interviewer and the candidate. I pass that transcript, formatted as a readable conversation, to Groq along with a detailed system prompt.
>
> The prompt instructs the model to evaluate the candidate on five specific categories. For each category, it generates a score from 0 to 100 and a comment explaining the score. It also identifies overall strengths and areas for improvement, then writes a final assessment paragraph.
>
> The five categories are: Communication Skills — how clearly and articulately they expressed themselves. Technical Knowledge — whether their answers showed genuine understanding. Problem Solving — whether they approached problems systematically. Cultural Fit — whether their attitude and responses suggest they'd work well in a team. Confidence and Clarity — their overall delivery and presence.
>
> The tricky part was getting consistent JSON output. I explicitly define the entire response structure in the prompt — including the exact field names, the fact that `categoryScores` is an array of objects with `name`, `score`, and `comment` fields, not a flat object. That distinction matters because the frontend `.map()`s over the array.
>
> The LLM then does the reasoning — it reads the transcript and evaluates against each criterion. It's not keyword matching. It's reading the full context of what the candidate said and how they said it."

**Key points:**
- Full transcript passed to Groq with system prompt
- 5 categories, each with score + comment
- JSON structure explicitly defined in prompt (array not object!)
- LLM does actual reasoning over full context

---

## Q10. What happens if the connection drops mid-interview?

**How to answer:**

> "This is an important edge case. There are a few layers to it.
>
> On the Vapi side, it has built-in reconnection logic. If the WebSocket drops momentarily, Vapi attempts to reconnect. The call may continue if reconnection succeeds quickly.
>
> On my client side, the Vapi SDK fires an `error` event for connection failures, and a `call-end` event when the call terminates — whether naturally or due to a drop. I handle both.
>
> For a genuine mid-interview drop where reconnection fails: the `call-end` event fires, my `handleGenerateFeedback` function is called with whatever transcript messages were collected up to that point. If there are enough messages, partial feedback is generated and saved. If the transcript is empty or too short, the user is redirected back to the dashboard.
>
> What I don't have in the current implementation is a 'resume interview' feature — so if you drop midway with only two questions answered, you get feedback on just those two. That's a known limitation. In a production system I'd save the partial transcript to Firestore incrementally during the call, not just at the end. That way if the browser crashes and refreshes, the partial transcript can be recovered."

**Key points:**
- Vapi has built-in reconnection
- `error` event + `call-end` event both handled
- On drop: whatever transcript was collected → feedback generated
- Honest limitation: no resume feature in current version
- Production improvement: save transcript incrementally, not just at end

---

## Q11. How would you scale this to handle 1,000 concurrent interview sessions?

**How to answer:**

> "Let's break it into layers.
>
> The voice layer — Vapi — is already a managed cloud service. They handle scaling on their side. That's one of the benefits of using a platform like Vapi instead of self-hosting.
>
> The Next.js application layer: I'd deploy it on Vercel with serverless functions. Each API call and Server Action runs in an isolated serverless invocation. Serverless auto-scales to handle concurrent requests without me managing infrastructure.
>
> The AI inference layer — Groq — is an API service. It handles concurrent requests. The limiting factor would be my API quota. At scale I'd upgrade to a paid tier and potentially add a request queue using BullMQ and Redis to handle rate limit spikes gracefully rather than returning errors.
>
> The database layer — Firestore — is a fully managed NoSQL database that scales horizontally. 1,000 concurrent users generating interviews and feedback is well within Firestore's capabilities.
>
> The main bottleneck I'd anticipate is the Groq API quota during peak usage. My mitigation would be: request queuing, retry logic with exponential backoff, and potentially caching common question sets for popular role + tech stack combinations to avoid redundant LLM calls.
>
> For monitoring at scale: I'd add structured logging, set up rate limit alerts on the Groq dashboard, and track p95 feedback generation latency."

**Key points:**
- Vapi: managed service, scales on their side
- Next.js: Vercel serverless, auto-scales
- Groq: API quota is bottleneck → request queue (BullMQ + Redis), retry with backoff
- Firestore: horizontally scalable, not a concern
- Caching: common role+stack question sets

---

## Q12. What was the hardest bug you hit while building this?

**How to answer:**

> "The most frustrating one was the feedback page crashing with a 'categoryScores.map is not a function' error.
>
> When I switched from using Google Gemini to Groq, I also changed from the `generateObject` function — which enforces a schema — to `generateText` — which just returns a string. I was parsing that string with `JSON.parse`. The issue was in my prompt: I had described `categoryScores` as a plain object with string keys — like `{ 'Communication Skills': 85 }`. But the frontend was calling `.map()` on it, expecting an array.
>
> So the data was being saved to Firestore as an object, not an array. The feedback page would then crash because you can't call `.map()` on an object.
>
> The fix was to look at what shape the frontend actually expected — an array of `{ name, score, comment }` objects — and update the JSON structure in my prompt to match that exactly. Once the prompt defined `categoryScores` as an array and gave example items with the right keys, Groq started returning the correct structure and the feedback page rendered perfectly.
>
> The lesson was: when you're using `generateText` instead of `generateObject`, the prompt IS your schema. You have to be just as precise in your prompt definition as you would be in a Zod schema."

**Key points:**
- categoryScores was object in prompt, but frontend expected array → `.map()` crash
- Root cause: switching from generateObject (enforced schema) to generateText (no enforcement)
- Fix: updated prompt to define exact array structure with example items
- Lesson: "the prompt IS your schema" when using generateText

---

## Q13. If you had to rebuild this without Vapi, what would you need to build yourself?

**How to answer:**

> "Without Vapi, I'd need to build several non-trivial pieces.
>
> First, browser audio capture — using the Web Audio API and MediaRecorder to capture the user's microphone input in real time.
>
> Second, WebRTC streaming — to send that audio to a server in real time. You need a signaling server for WebRTC handshake, and potentially a TURN server for NAT traversal.
>
> Third, speech-to-text — I'd integrate Deepgram or OpenAI Whisper to transcribe the audio stream. Deepgram has a streaming API that can handle real-time audio well.
>
> Fourth, turn-taking logic — detecting when the user has genuinely finished speaking before sending the transcript to the LLM. This is harder than it sounds. Simple silence detection isn't enough; you need to handle pauses mid-sentence.
>
> Fifth, LLM response generation — call the LLM with the conversation history to generate the AI's next response. That part I already do with Groq.
>
> Sixth, text-to-speech — convert the LLM's text response back to audio using something like ElevenLabs, Google Cloud TTS, or OpenAI TTS, and play it in the browser.
>
> Seventh, conversation state management — maintaining the full conversation history across turns, managing context window size, deciding when to summarize older messages.
>
> That's essentially a real-time voice agent platform. It's months of engineering work. Vapi replaced all of that with a single SDK."

**Key points:**
- WebRTC audio capture → Deepgram STT → LLM → ElevenLabs TTS
- Turn-taking logic (hard problem)
- Conversation state management
- Signaling server + TURN server for WebRTC
- Quantify: "months of engineering work"

---

## Q14. What's "back-channeling" in the context of voice AI, and did you implement it?

**How to answer:**

> "Back-channeling is when a listener makes small verbal acknowledgments while the speaker is still talking — things like 'uh-huh', 'right', 'I see', 'go on'. In human conversation this signals active listening without interrupting the speaker. It makes conversations feel natural instead of robotic.
>
> In voice AI, implementing back-channeling is genuinely hard. The system has to detect that the user is mid-sentence, generate a short acknowledgment that doesn't disrupt their flow, and play it at the right moment — usually during a natural breath or slight pause.
>
> In PrepWise, I did not implement this myself. Vapi has some built-in natural conversation behaviors depending on the assistant configuration, but the level of back-channeling you get depends on the model and configuration. It's not something I built custom logic for.
>
> If I were building this from scratch and wanted true back-channeling, I'd need to run a secondary lightweight audio classifier on the input stream to detect mid-sentence pauses, generate short acknowledgments from a pre-defined set, and play them through a low-latency audio channel without blocking the main conversation thread."

**Key points:**
- Back-channeling = "uh-huh", "right", "I see" mid-conversation
- Makes AI feel human and attentive
- Hard to implement: need mid-sentence pause detection without interruption
- Be honest: Vapi provides some natural behavior; you didn't build custom back-channeling
- Show you understand what a custom implementation would require

---

## Q15. How do you prevent the AI interviewer from asking irrelevant or repeated questions?

**How to answer:**

> "There are two mechanisms at play.
>
> The first is that the questions are pre-generated before the interview starts. When the user completes the setup call, Groq generates a specific list of questions based on their exact role, tech stack, and experience level. Those are saved to Firestore and passed to the Vapi interviewer as a structured list. So the interviewer isn't free-form generating questions mid-interview — it's working from a curated list. That eliminates most irrelevancy.
>
> The second mechanism is in the Vapi assistant configuration. The system prompt instructs the interviewer to ask questions from the provided list in order, and to avoid asking the same question twice. The conversation history that Vapi maintains means the model can see what it already asked and what the candidate already answered.
>
> In practice, because the questions are role-specific and pre-generated, repetition is rare. The LLM generated them with awareness of the full list, so they're typically varied in topic and approach.
>
> What could still go wrong: if a follow-up question the AI asks spontaneously happens to overlap with a future list question. In a production system I'd address this by having the post-processing step check if any follow-up questions semantically overlap with upcoming planned questions, and skip those planned questions if they do. But that's an enhancement I'd add with more time."

**Key points:**
- Questions pre-generated before call starts → eliminates free-form irrelevancy
- System prompt tells interviewer to work through the list, not repeat
- Vapi maintains conversation history → model sees what was already asked
- Honest edge case: spontaneous follow-ups might overlap with planned questions
- Production enhancement: semantic overlap detection

---

## 💡 General Interview Tips for PrepWise Questions

1. **Own what Vapi does.** Don't pretend you built the STT/TTS pipeline. Interviewers respect honesty. Say: *"Vapi handles the audio infrastructure — my contribution was the integration, the server tool, and the full feedback pipeline."*

2. **Lead with architecture.** For any question, start at a high level then drill down. Don't start with code details.

3. **Use the word "trade-off."** Every choice you made was a trade-off. Name what you gave up and why it was worth it.

4. **Acknowledge real limitations.** No resume-on-drop, no back-channeling, JSON parse can fail. Interviewers respect that you know your system's gaps.

5. **Show how you'd improve it.** Always have a "if I had more time" answer ready: request queuing, incremental transcript saves, streaming feedback, semantic deduplication of questions.

6. **Numbers matter.** Even rough ones: "Groq can do ~500 tokens/second", "Firestore compound queries need composite indexes", "WebRTC handshake adds ~100–300ms". Shows engineering depth.
