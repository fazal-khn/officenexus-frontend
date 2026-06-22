# OfficeNexus Frontend

[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

The web client for **OfficeNexus**, a collaborative real-time office suite. Built on React 19, Vite, TypeScript, and Tailwind CSS v4.0, it delivers a high-performance workspace including collaborative rich-text document editors, spreadsheets, and presentation builders, complete with live presence cursors and peer synchronization.

---

## 🌟 Core Features

- **Collaborative Document Editor**: Implemented with **TipTap** (ProseMirror-based editor framework) supporting bold, highlights, links, dynamic tables, images, word counters, and export to PDF/Word.
- **Interactive Spreadsheets**: Grid interface supporting formulas, custom row/column heights, frozen cells, sheet lists, and direct Excel (.xlsx) imports/exports.
- **Collaborative Presentation Builder**: Drag-and-drop elements, background controls, presentation transition effects, presenter mode, speaker notes, and PowerPoint exports.
- **Real-Time Synchronizations**: Instant peer updates, presence list badges, and live floating cursor indicators powered by **Socket.io-client**.
- **Modern State Engine**: Responsive state handling, offline caching, and user token validation managed cleanly through **Zustand**.
- **Interactive UI/UX**: Radix UI primitives (avatars, dropdowns, dialogs, sliders), dynamic layout scaling, and fluid animations built with **Framer Motion**.

---

## 🛠️ Tech Stack & Dependencies

- **Framework**: React 19 & TypeScript 6.0 & Vite 8.0
- **Style Architecture**: Tailwind CSS v4.0 & Radix UI Primitives
- **Collaboration**: `socket.io-client` (real-time events)
- **Rich Editor**: `@tiptap/react` and official extensions (StarterKit, Tables, Images, Tasks)
- **State Management**: `zustand` (fast, lightweight stores)
- **Animations**: `framer-motion`
- **Charts & Statistics**: `chart.js` & `react-chartjs-2`
- **Export Engines**: `jspdf` (PDF renderers), `docx` (Word templates), `xlsx` (Excel spreadsheets)
- **HTTP Client**: `axios` (configured with auto-refresh interceptors for JSON Web Tokens)

---

## ⚡ Real-Time Collaboration Architecture

OfficeNexus handles real-time editing using peer communication synchronized through a Node.js WebSocket gateway:

```
+-------------------+           +-------------------+
|  Client 1 (Vite)  |           |  Client 2 (Vite)  |
|  - TipTap Editor  |           |  - TipTap Editor  |
|  - Cursor Track   |           |  - Cursor Track   |
+---------+---------+           +---------+---------+
          |                               ^
     socket.emit                     socket.on
     'doc:change'                    'doc:change'
          |                               |
          +------> [ Railway Gateway ] ---+
                    - Socket.io Server
                    - Room Presence Map
```

---

## 🚀 Installation & Local Run

1. **Prerequisites**: Confirm Node.js (v18+) is installed.

2. **Clone the Repository**:
   ```bash
   git clone https://github.com/fazal-khn/officenexus-frontend.git
   cd officenexus-frontend
   ```

3. **Install Node Packages**:
   ```bash
   npm install
   ```

4. **Setup Environment Variables**:
   Create a `.env.local` file:
   ```env
   VITE_API_URL="http://localhost:4000"
   ```

5. **Start Dev Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.

6. **Build for Vercel Deploy**:
   ```bash
   npm run build
   ```

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
