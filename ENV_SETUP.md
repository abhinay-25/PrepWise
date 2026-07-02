# PrepWise — Environment Variables Setup Guide

This file documents every environment variable required to run PrepWise locally.

## Copy `.env.example` to `.env.local`

```bash
cp .env.example .env.local
```

Then fill in each value as described below.

---

## Variable Reference

### Vapi (Voice AI Platform)
| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_VAPI_WEB_TOKEN` | [vapi.ai](https://vapi.ai) → Account → API Keys → Web Token |
| `NEXT_PUBLIC_VAPI_ASSISTANT_ID` | Vapi Dashboard → Assistants → Your assistant → Copy ID |

### Groq (AI Language Model)
| Variable | Where to get it |
|---|---|
| `GROQ_API_KEY` | [console.groq.com/keys](https://console.groq.com/keys) → Create API Key (free) |

### Firebase (Client SDK — browser)
| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Console → Project Settings → General → Your apps → firebaseConfig |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Same as above |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Same as above |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Same as above |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Same as above |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Same as above |

### Firebase (Admin SDK — server)
| Variable | Where to get it |
|---|---|
| `FIREBASE_PROJECT_ID` | Firebase Console → Project Settings → Service accounts → Generate new private key |
| `FIREBASE_CLIENT_EMAIL` | Same JSON file — `client_email` field |
| `FIREBASE_PRIVATE_KEY` | Same JSON file — `private_key` field (wrap in double quotes) |

### App
| Variable | Value |
|---|---|
| `NEXT_PUBLIC_BASE_URL` | `http://localhost:3000` for local dev, or your ngrok/deployment URL |
