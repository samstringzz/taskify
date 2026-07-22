# Taskly — React Native To-Do List

Developer exercise submission for **AAIR Labs**: a simple To-Do List app built with **Expo (React Native)**, **TypeScript**, **Expo Router** (React Navigation), and **AsyncStorage**.

## Features

### Core

- **Add tasks** with title and optional description
- **Mark complete / incomplete** with clear visual distinction
- **Delete tasks** (with confirmation)
- **Task list** with empty-state handling
- **Local persistence** via AsyncStorage (survives app relaunches)
- **Navigation** — two tabs via Expo Router / NativeTabs:
  - **Tasks** — list screen
  - **Add** — add-task screen
- **Voice input FAB** — tap the mic to dictate; speech is transcribed via **Groq (free Whisper, preferred)**, then Gemini / OpenAI as fallbacks, and split into tasks (e.g. _“Buy provisions and call mom”_)

### Bonus

- Optional **due dates** (native date picker) + sort (incomplete first, then earliest due date)
- **Search** and **All / Active / Done** filters
- **Light / Dark** theme toggle (persisted)
- **Unit tests** for task-splitting logic
- **TypeScript** throughout
- Subtle **pulse animation** while listening

---

## Screenshots

Captured on a real device / simulator (full screen). Source files also live under [`assets/`](./assets).

### Task List — empty state

![Task List empty state](./screenshots/01-task-list-empty.png)

### Task List — mixed completed & incomplete

![Task List with mixed tasks](./screenshots/02-task-list-mixed.png)

### Add Task screen

![Add Task screen](./screenshots/03-add-task.png)

### Filter — Active tasks

![Active tasks filter](./screenshots/04-filter-active.png)

### Filter — Completed tasks

![Completed tasks filter](./screenshots/05-filter-completed.png)

### Dark theme (bonus)

![Empty state in dark theme](./screenshots/06-dark-theme.png)

### Voice input flow (recording)

Screen recording of the voice FAB flow (listen → transcribe → tasks added):

- [Download / play `voice-flow.mov`](./screenshots/voice-flow.mov)
- Original: [`assets/entire flow.mov`](./assets/entire%20flow.mov)

---

## Prerequisites

- Node.js 20+
- npm
- Expo Go on a phone, **or** iOS Simulator / Android Emulator
- (Optional) Groq / Gemini / OpenAI API keys for real speech-to-text

## Setup

```bash
git clone <your-repo-url>
cd taskly   # or nobzo if you kept the folder name
npm install
cp .env.example .env
```

Edit `.env`:

```bash
EXPO_PUBLIC_GROQ_API_KEY=gsk_your_groq_key
EXPO_PUBLIC_GEMINI_API_KEY=your-gemini-api-key
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-openai-key
```

> **Recommended:** free Groq key from [console.groq.com/keys](https://console.groq.com/keys) (Whisper on free tier).  
> Provider order: **Groq → Gemini → OpenAI**. If all fail / none set, voice runs in **demo mode**.

## Run

```bash
npm start
```

Then press `i` (iOS), `a` (Android), or scan the QR code with Expo Go.

```bash
npm run ios
npm run android
npm run web
```

## Tests

```bash
npm test
```

Covers local natural-language splitting used by the voice FAB.

## Project structure

```
src/
  app/
    _layout.tsx          # Providers + root stack
    (tabs)/
      _layout.tsx        # NativeTabs shell
      index.tsx          # Task List screen
      add-task.tsx       # Add Task screen
  components/
    app-tabs.tsx         # Tab bar (Tasks + Add)
    TaskItem.tsx
    TaskToolbar.tsx      # Search, filters, theme toggle
    VoiceFab.tsx         # Mic FAB + recording UI
    EmptyState.tsx
  context/
    TaskContext.tsx      # CRUD + AsyncStorage sync
    ThemeContext.tsx     # Light/dark preference
  services/
    storage.ts           # AsyncStorage helpers
    speechToText.ts      # Groq + Gemini + OpenAI with failover
    aiKeys.ts            # Provider key helpers
    gemini.ts            # Gemini API helper
    splitTasks.ts        # Local + AI task splitting
  types/task.ts
screenshots/             # App screenshots + voice flow recording
assets/                  # Original captures + app icons
```

## Voice input flow

1. Tap the **🎤 FAB** on the Tasks or Add tab → recording starts (pulse animation).
2. Speak one or more tasks (_“Buy provisions and call mom”_).
3. Tap again to stop → audio goes to **Groq**, then Gemini / OpenAI if needed.
4. Transcript is split into separate tasks (AI-assisted when a key is present, with a local heuristic fallback).
5. New tasks appear on the list and are persisted.

## Edge cases handled

- Empty title blocked on Add screen
- Empty list / no filter matches empty states
- Delete confirmation
- Due date via native date picker (optional)
- Missing mic permission messaging
- Missing API key → demo transcription path
