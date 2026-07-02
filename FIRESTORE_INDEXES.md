# PrepWise — Firestore Index Setup

PrepWise requires **two composite indexes** in Firestore to run all queries correctly.
Without these, you'll see a `9 FAILED_PRECONDITION: The query requires an index` error.

## How to Create Indexes

### Method 1: Click the Auto-Generated Link (Easiest)

When you first run the app and see the error, Firestore includes a direct link in the error message:
```
FAILED_PRECONDITION: The query requires an index. You can create it here: https://console.firebase.google.com/...
```

Just click that link and press **"Create Index"** in the Firebase Console.

### Method 2: Create Manually in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com) → Your Project → Firestore → **Indexes** tab.
2. Click **"Add Index"** and create the following two indexes:

---

## Required Indexes

### Index 1 — User's past interviews
| Collection | Field | Direction |
|---|---|---|
| `interviews` | `userId` | Ascending |
| `interviews` | `createdAt` | Descending |

### Index 2 — Available interviews feed
| Collection | Field | Direction |
|---|---|---|
| `interviews` | `finalized` | Ascending |
| `interviews` | `createdAt` | Descending |
| `interviews` | `userId` | Descending |

---

## Index Build Time

After creating an index, Firestore takes **1–3 minutes** to build it.
The status changes from `Building` to `Enabled`. Only then will the queries work.
