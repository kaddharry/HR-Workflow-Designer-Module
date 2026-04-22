# HR Workflow Designer

A robust, production-ready React Flow application designed to orchestrate and simulate HR workflows. Developed as a technical showcase for the Tredence Case Study, this project demonstrates advanced React architecture, complex state management, and an emphasis on user experience and visual polish.

## 🚀 Live Demo

*(Add your Vercel deployment link here after deploying)*

## 🏗️ Architecture & Stack

* **Framework:** React 18 with Vite for lightning-fast HMR and optimized production builds.
* **Canvas Engine:** `@xyflow/react` (React Flow) for highly performant, customizable node-based graph rendering.
* **State Management:** `zustand` for lightweight, scalable global state (supporting complex undo/redo stacks and real-time simulation synchronization).
* **Form Handling & Validation:** `react-hook-form` paired with `zod` schema validation for dynamic, type-safe node property forms.
* **Mock API Integration:** `msw` (Mock Service Worker) to intercept RESTful API requests (`GET /automations`, `POST /simulate`), seamlessly simulating backend latency and logic.
* **Styling:** Tailwind CSS + custom keyframe animations for polished, dynamic UI feedback.

## 🛠️ How to Run Locally

### Prerequisites

* Node.js (v18+)
* npm or yarn

### Installation

1. Clone the repository:

   ```bash
   git clone <your-repo-url>
   cd "AI HR"
   ```
2. Install dependencies:

   ```bash
   npm install
   ```
3. Set up the environment variable:

   ```bash
   cp .env.example .env
   ```

   *(Note: No real API key is required. The application uses MSW to mock backend interactions. A dummy value is already provided in **`.env.example`** for local testing.)*
4. Start the development server:

   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:5173`.

## 🧠 Design Decisions & Engineering Trade-offs

1. **Zustand over Context API:**
   Managing node positions, edges, history states, and real-time animation flags requires frequent, granular updates. Zustand prevents the unnecessary re-renders that the Context API would trigger, keeping the canvas highly performant even with complex graphs.

2. **Breadth-First Search (BFS) Simulation Engine:**
   The workflow simulation relies on a robust BFS algorithm to traverse from `Start` nodes through connected dependencies. It handles asynchronous mock API calls, detects cyclic redundancies, and emits timeline steps to the global simulation store for synchronized UI wave animations.

3. **Strict Validation Pipeline (****`zod`****):**
   Using Zod ensures structural integrity. Workflows cannot be simulated or exported unless they pass strict checks (e.g., must have a Start/End node, no orphan nodes, no cycles, form data validation).

4. **Dynamic Form Architecting:**
   `Automated Step` nodes dynamically alter their parameter fields based on the selected "Action". I implemented this using `react-hook-form`'s `useWatch` to reactively render the appropriate inputs without losing the underlying schema integrity.

5. **Decoupled Stores:**
   I separated the state into `workflowStore` (graph structure, undo/redo), `uiStore` (selection, properties panel, validation errors), and `simulationStore` (playback state, wave animation tracking) to enforce separation of concerns and maintainable scaling.

## ✅ Completed Features

* [x] **Fully Interactive Canvas:** Drag-and-drop nodes from the palette, connect edges, and manipulate the graph.
* [x] **5 Distinct Node Types:** Start, Task, Approval, Automated Step, End.
* [x] **Advanced Graph Interactions:**

  * **Quick-Add (****`+`****):** Single-click to automatically spawn and connect the next logical node.
  * **Multi-Select:** Hold `Ctrl` and drag to lasso multiple nodes for bulk moving or deletion.
  * **Double-Click Edit:** Double-click a node to instantly open its property panel.
* [x] **Dynamic Node Forms:** Robust, real-time validation for node-specific properties.
* [x] **Workflow Simulation:** Backend mock execution (`MSW`) with a visual BFS "wave" animation (pulsing nodes, path coloring).
* [x] **Start Node Picker:** Intelligently detects multiple start points and prompts the user to select the simulation origin.
* [x] **Validation Engine:** Prevents cycles, detects orphan nodes, and enforces schema requirements.
* [x] **Auto-Layout:** Integrates `dagre` to automatically format messy graphs into clean, directional layouts.
* [x] **Undo / Redo Stack:** Keyboard shortcut supported (`Ctrl+Z`, `Ctrl+Shift+Z`).
* [x] **Import / Export:** JSON serialization of the workflow graph state.
* [x] **Interactive Tooling:**

  * Edge customization (Color, Style, Thickness) via floating toolbar.
  * Rotating Tips Widget.
  * Background Mode Toggle (Dots, Grid, Plain).

## ⏳ What I Would Add With More Time

1. **Backend Integration (Node.js/Go):** Replace `msw` with a real backend engine to persist workflows to a database (PostgreSQL/MongoDB) and execute actual Python/Node scripts for the "Automated" steps.
2. **Real-time Collaboration:** Integrate WebSockets (e.g., Yjs or Socket.io) to allow multiple HR managers to concurrently edit a workflow.
3. **Sub-Workflows (Nested Graphs):** Allow complex nodes to expand into their own nested React Flow instances for massive enterprise hierarchies.
4. **Mini-map Overhaul & Accessibility:** Add comprehensive ARIA tags to the canvas and improve keyboard navigation for users relying on screen readers.
5. **E2E Testing Pipeline:** Implement Cypress or Playwright to automate testing of the drag-and-drop interactions and node connection mechanics.

## 💡 Tips & Shortcuts

* **Pan Canvas:** Click and drag anywhere on the empty canvas.
* **Multi-select:** Hold `Ctrl` and drag a selection box to highlight multiple elements.
* **Quick Edit:** Double-click any node to open its configuration panel.
* **Edge Styling:** Click on any connecting line to change its color, stroke thickness, or style.
* **Undo/Redo:** Use `Ctrl + Z` and `Ctrl + Shift + Z` to navigate your history stack.
