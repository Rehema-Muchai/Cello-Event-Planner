# 🎻 Cello — The Organizer OS
### An AI-Native, Real-Time Event Management Ecosystem

> A cloud-based SaaS platform that unifies the entire event lifecycle into a single intelligent **Event Hub** — replacing the chaos of spreadsheets, calendars, task boards, and vendor chat threads with one real-time, conflict-aware, voice-assisted workspace.

![React](https://img.shields.io/badge/React-18-61dafb) ![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%7C%20Auth%20%7C%20Storage-ffca28) ![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38bdf8) ![Vite](https://img.shields.io/badge/Vite-Build-646cff)

| | |
|---|---|
| 🌐 **Live Demo** | `https://cello-planner.web.app/` |
| 📹 **Walkthrough** | `https://drive.google.com/file/d/1y8-9pP2mKtmRRW3-7lLuwHXs3_rocTCp/view?usp=sharing` |
| 👤 **Author** | Rehema-Muchai |

---

## 📌 Table of Contents
- [What is Cello?](#-what-is-cello)
- [The Problem](#-the-problem)
- [UN SDG Alignment](#-un-sdg-alignment)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture & Data Flow](#-architecture--data-flow)
- [Security Model](#-security-model)
- [Getting Started](#-getting-started)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Screenshots](#-screenshots)
- [Project Structure](#-project-structure)

---

## 🎯 What is Cello?
Cello is a full-stack event-planning platform built for professional organizers. Every event gets a dedicated **Event Hub** with eight integrated modules — from budget variance tracking to a voice-driven AI assistant that turns planning meetings into actionable Kanban tasks. Built on **React + Firebase**, it syncs in real time across every connected device and proactively catches logistical conflicts *before* they become day-of crises.

## 🧩 The Problem
Event planning is fragmented and reactive. Organizers today suffer from:
1. **Tool Fragmentation** — juggling 5–7 disconnected apps (Google Calendar, Excel, Trello, WhatsApp), creating data silos and version-control errors.
2. **Logistical Blind Spots** — double-booked venues, vendors, or staff going unnoticed until event day.
3. **Reactive Finances** — tools that only track *spent* money, never warning about burn rate or upcoming liabilities.

**Cello is the single source of truth** that detects conflicts automatically and automates the administrative overhead.

## 🌍 UN SDG Alignment
- **SDG 8 — Decent Work & Economic Growth:** Cuts wasted admin hours and prevents costly logistical errors that damage organizers' livelihoods.
- **SDG 9 — Industry, Innovation & Infrastructure:** Replaces fragmented legacy tools with an integrated, AI-native cloud platform, modernizing the creative-economy stack.
- **SDG 11 — Sustainable Cities & Communities:** Better-organized events strengthen community gatherings, cultural celebrations, and civic participation.

## ✨ Features
### The Intelligent Event Hub (8 modules per event)
| Module | What it does |
|---|---|
| **Overview** | Triage dashboard, live countdowns, and a **Day-Of Command Center** that auto-activates on the event date |
| **Budget Tracker** | Planned-vs-actual variance, burn-rate alerts at 75% / 90%, receipt/invoice linking, and Paid / Pending / Scheduled liability tracking |
| **Vendor Rolodex** | Persistent CRM with post-event ratings and cross-portfolio availability checks |
| **Tasks (Kanban)** | Drag-and-drop board with deadlines synced to the master calendar |
| **Cello Echo 🎙️** | Voice-first AI: real-time multilingual transcription that auto-extracts tasks into the board |
| **Gate Dashboard** | Real-time check-in with live counters synced across all devices |
| **Photos (AfterGlow)** | Secure media vault |
| **Post-Event Report** | Auto-calculated "Success Score" from budget, task completion, and attendance |

### Cross-Cutting Systems
- **Master Calendar & Conflict Engine** — portfolio-wide view that flags **date conflicts** and **resource conflicts** (same vendor booked twice).
- **Smart Notifications** — instant confirmations plus bundled digest reminders at **7 / 3 / 1 days** before any deadline.

## 🛠 Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion |
| Backend (BaaS) | Firebase — Firestore, Auth, Storage, Hosting |
| AI & Logic | Web Speech API (browser STT), Heuristic NLP (client-side task extraction) |
| Email | EmailJS (transactional notifications) |

## 🏗 Architecture & Data Flow
```text
User speaks in Echo
      │  Web Speech API (browser STT)
      ▼
Transcript text
      │  Heuristic NLP (client-side parsing)
      ▼
Structured task { title, deadline, priority, assignee }
      │  Firestore write
      ▼
onSnapshot listener ──► Kanban updates in real time on ALL devices
```
Firestore's `onSnapshot` is the backbone: a guest checked in at the gate, a budget line edited by a co-host, a task moved on the board — all propagate instantly without a page refresh.

## 🔒 Security Model (Zero-Trust)
- **Firestore Security Rules** enforce that users can only read/write documents where `auth.uid == hostId`.
- **Multi-tenant isolation** — strict data separation between organizers.
- **Storage rules + signed URLs** restrict receipt/photo uploads to event owners.
- **Secrets hygiene** — API keys live in `.env` (gitignored); a leaked key was rotated in Google Cloud and purged from git history via `git filter-repo` before the first push.

## 🚀 Getting Started
```bash
# 1. Clone
git clone https://github.com/Rehema-Muchai/Cello-Event-Planner.git
cd cello-planner

# 2. Install
npm install

# 3. Configure Firebase
firebase login
firebase use --add            # select your project

# 4. Set environment variables (NEVER commit real keys)
cp functions/.env.example functions/.env
#   -> paste your Gemini API key + Firebase config into .env

# 5. Run locally
npm run dev
```
> 🔐 `.env` files are gitignored. Use `.env.example` as the documented template.

## 🧪 Testing
| Type | Tool | Covers |
|---|---|---|
| Unit | Vitest / Jest | Conflict-detection engine, burn-rate calculator, Success Score, NLP task extraction |
| Integration | Firebase Emulator Suite | Firestore rules — tenant isolation, signed-URL storage access |
| E2E / Manual QA | — | register → create event → add vendor → log budget → Echo voice → conflict check → post-event report, across desktop + mobile |

```bash
npm test            # unit
npm run test:e2e    # e2e (if configured)
```
**Latest run:** `[PASTE PASSING TEST OUTPUT / SCREENSHOT]`

## ☁️ Deployment
```bash
npm run build
firebase deploy --only hosting,firestore,storage,functions
```
- **Frontend:** Firebase Hosting (global CDN)
- **Backend/DB:** Firestore + Auth + Storage + Cloud Functions
- **Env vars:** managed via Firebase, never in source
- **Live:** `[PASTE URL]`

## 🖼 Screenshots
| Dashboard | Budget | Echo | Post-Event |
|---|---|---|---|
| `[img]` | `[img]` | `[img]` | `[img]` |

## 📁 Project Structure
```text
cello-planner/
├── src/
│   ├── pages/        # auth, dashboard, events, budget, vendors, gate, gallery…
│   ├── components/   # Kanban, Calendar, Echo recorder, Command Center…
│   ├── hooks/        # useAuth, useRealtime, useEcho…
│   ├── services/     # firebase config, EmailJS, NLP parser
│   └── utils/        # conflict engine, burn-rate, success score
├── functions/        # serverless logic (.env gitignored, .env.example committed)
├── firestore.rules / storage.rules   # zero-trust security
└── firebase.json
```
## 🖼 Screenshots

### Event Hub Dashboard
![Dashboard](screenshots/dashboard.png)

### Cello Echo Voice Transcription
![Echo](screenshots/echo.png)

### Conflict Detection Warning
![Conflict](screenshots/conflict-warning.png)

### Test Suite Output
![Tests](screenshots/test-output.png)
---
Built with ❤️ and a lot of coffee. © Rehema-Muchai.
