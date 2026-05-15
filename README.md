# Aman — AI-Powered Survival Platform

> **Predict. Prepare. Survive. — Even when the network doesn't.**

---

## The Problem

Natural disasters — floods, wildfires, earthquakes, cyclones — are intensifying. Every year, **>200 million people** are affected. The gaps are lethal:

- ❌ **No real-time hyperlocal risk data** — weather alerts arrive too late or too generic
- ❌ **Broken communication** — cell towers fail, leaving victims silent
- ❌ **Zero offline capability** — most apps are useless without internet
- ❌ **No AI-driven prevention** — reaction is too slow; prediction saves lives

**Aman** closes all four gaps in a single progressive web app.

---

## The Solution

Aman is an **offline-first PWA** that turns any smartphone into a survival companion — without requiring an internet connection, special hardware, or pre-installed data.

### Core Capabilities

| Capability | How Aman Solves It |
|---|---|
| **Hyperlocal AI Risk Engine** | Gemini 2.5 Flash + Groq/Llama fallback analyzes GPS, weather (Open-Meteo), terrain, battery, signal, time of day — returns structured verdict: Safe / Caution / Avoid |
| **Offline-First Architecture** | Full IndexedDB database with Dexie.js. All risk snapshots, SOS packets, maps, and guides cached. **Zero-network operation.** |
| **Multi-Link SOS Protocol** | 4-layer emergency communication: satellite-ready packets → delayed sync (2G/drone window) → acoustic/optical beacons → mesh P2P |
| **Smart Sync** | When internet appears for even 1 second — compressed packets auto-sync to backend |
| **Offline Maps + POI** | MapLibre GL with cached OSM tiles, accuracy circle, route drawing. Shelters, water sources, medical points, signal zones as filterable layers |
| **Survival Academy** | Context-aware offline guides adapted to terrain (mountain / forest / water / urban) with interactive checklists |
| **Red Mode (Emergency UI)** | High-contrast interface with instant SOS access and shelter map — activates automatically during emergencies |

---

## Architecture

```
Frontend (PWA)                     Backend (FastAPI)
┌─────────────────────┐            ┌──────────────────────┐
│  React 19 + TS 6    │  HTTP/JSON │  FastAPI + Python     │
│  Vite 8 + PWA       │◄──────────►│  Gemini 2.5 Flash     │
│  Zustand (state)    │            │  Groq/Llama fallback  │
│  Dexie.js (offline) │            │  Open-Meteo API       │
│  MapLibre GL (maps) │            │  Rule-based fallback  │
│  Web Audio API      │            │  SOS receiver + sync  │
└─────────────────────┘            └──────────────────────┘
        │                                    │
        ▼                                    ▼
  Browser APIs                     External APIs
  • Geolocation (GPS)              • Open-Meteo (weather)
  • Battery API                    • Gemini API (AI risk)
  • Network Info                   • Groq API (AI fallback)
  • Cache API (tiles)              • OSM tiles (maps)
  • Web Audio API (beacon)
  • Service Worker (PWA)
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript 6, Vite 8, Tailwind CSS 4 |
| **State** | Zustand 5 |
| **Offline DB** | Dexie.js (IndexedDB) |
| **Maps** | MapLibre GL JS 5 |
| **PWA** | vite-plugin-pwa + Workbox |
| **Charts** | Recharts |
| **UI** | shadcn/ui, Radix UI, Phosphor Icons |
| **Backend** | FastAPI (Python 3.12) |
| **AI** | Google Gemini 2.5 Flash, Groq (Llama 70B) |
| **Weather** | Open-Meteo (free, no API key) |
| **P2P** | PeerJS (WebRTC) |
| **Audio** | Web Audio API (high-frequency SOS tone) |

---

## Screens

| Screen | Purpose |
|---|---|
| **Dashboard** | AI location scan, weather, risk level, quick actions |
| **Map** | Offline map with POI layers, accuracy circle, route drawing, area download |
| **Prepare Trip** | Select terrain → AI analyzes → download offline area + guides |
| **Survival Academy** | Context-aware offline guides with interactive checklists |
| **SOS** | Emergency packet creation, light/audio beacons, history |
| **Red Mode** | High-contrast emergency UI with instant SOS |

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/api/v1/weather` | Current weather + forecast |
| `POST` | `/api/v1/analyze-location` | AI risk analysis (GPS + weather + terrain) |
| `POST` | `/api/v1/ai/risk` | AI risk analysis (direct) |
| `POST` | `/api/v1/ai/guide` | AI survival guide generation |
| `POST` | `/api/v1/sos` | Submit SOS packet |
| `GET` | `/api/v1/sos` | List SOS packets |
| `POST` | `/api/v1/sync` | Batch sync offline queue |
| `GET` | `/api/v1/poi` | Get nearby POI (shelters, water, medical, signal) |

---

## Quick Start

```bash
# Backend
cd backend
cp .env.example .env  # add GEMINI_API_KEY / GROQ_API_KEY (optional)
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend
cd frontend
npm install
npm run dev          # opens at localhost:5173
```

> The app works without any API keys. Without Gemini/Groq, the backend uses a **rule-based risk engine** that computes scores from weather, terrain, and time data.

---

## Offline Resilience

Aman follows a strict **degradation hierarchy**:

```
🌐 Online → Full AI + weather + POI from backend
📶 Weak signal → Cached data from IndexedDB, delayed sync
📴 Offline → All features work from local cache + PWA SW
```

---

## Impact

- **30M+ people** in Central Asia live in disaster-prone mountain/forest regions with limited connectivity
- **90%+** of survival situations start with a smartphone — Aman turns it into a lifeline
- **No data plan required** — fully functional offline after first load
- **No special hardware** — works on any modern smartphone via browser

---

## Roadmap

- [ ] **Satellite API integration** (NASA EarthData, Starlink Direct-to-Cell)
- [ ] **Mesh P2P** (PeerJS WebRTC for group disasters)
- [ ] **Desktop dashboard for rescue coordinators** (real-time SOS map)
- [ ] **AI chat** (Gemini-powered survival assistant)
- [ ] **Lazy loading** (code-split MapLibre and Recharts)
- [ ] **Audio beacon presets** (safe frequency range with auto-stop timer)
- [ ] **Light beacon** (Morse timing + flash API)

---

## Team

Built for [Hackathon Name] — Track: Weather Intelligence / Disaster Alerts / AI Innovation

> *"Disasters don't wait for a signal. Neither should your survival tool."*
