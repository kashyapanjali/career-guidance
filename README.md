# Career Guidance App — Frontend

A React-based web application that helps students discover the best career path using AI-powered analysis.

---

## Features

- **Form-Based Analysis** — Enter name, CGPA, and skills to get career recommendations
- **Resume Upload** — Upload PDF/DOCX/TXT resume for automatic skill extraction and career matching
- **AI Career Recommendations** — Best match career path with match percentage + alternative options
- **Skills Gap Analysis** — Visual chart comparing your skills vs. required skills for the recommended career
- **Career Roadmap Viewer** — Interactive roadmap with topics, subtopics, and learning resources (powered by roadmap.sh)
- **Download Roadmap as PNG** — Export the career roadmap as an image
- **AI Chatbot** — Gemini-powered career counselor for real-time Q&A
- **Dark Mode** — Toggle between light and dark themes
- **Animated Stats** — Engaging stat counters on the home page
- **Local Fallback** — Works even if the backend is unavailable (uses local scoring logic)
- **Session Persistence** — Saves last results using localStorage

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend framework |
| JavaScript | Application logic |
| CSS | Custom styling |
| Lucide React | Icons |
| html2canvas | Roadmap PNG export |

---

## Installation

```bash
# Clone the repository
git clone <repository-url>

# Go to the frontend folder
cd career-guidance

# Install dependencies
npm install

# Start the dev server
npm start
```

The app runs at `http://localhost:3000`

---

## Environment Variables

Create a `.env` file in the project root (optional):

```
REACT_APP_API_URL=http://127.0.0.1:5000
```

If the backend is not running, the app will still work using local logic.

---

## Project Structure

```
career-guidance/
├── public/
│   └── index.html
├── src/
│   ├── App.js                   # Root component
│   ├── CareerGuidanceApp.js     # Main app (Home, Form, Resume Upload, Results, Chatbot)
│   ├── CareerGuidanceApp.css    # All app styles
│   ├── RoadmapViewer.js         # Interactive career roadmap viewer
│   ├── RoadmapViewer.css        # Roadmap viewer styles
│   └── index.js                 # Entry point
├── package.json
└── README.md
```

---

## Pages & Components

| Component | Description |
|---|---|
| `HomePage` | Landing page with feature cards and animated stats |
| `FormPage` | Input form for name, CGPA, and skill selection |
| `ResumeUploadPage` | Drag & drop resume upload with file preview |
| `ResultsPage` | Career match results, skills gap chart, courses, companies, roadmap |
| `RoadmapViewer` | Full interactive roadmap with resource panel |
| `ChatBot` | Floating AI career assistant |
| `StatCounter` | Animated number counter with intersection observer |

---
