
Volvo Motores - Railway-ready package
====================================

Structure:
- backend/ (contains server.js and volvo.db)
- frontend/ (React app source; build to frontend/dist and backend will serve it)
- To run locally:
  1) Backend: cd backend && npm install && node server.js
  2) Frontend (dev): cd frontend && npm install && npm run dev
  3) To produce static assets for backend: cd frontend && npm install && npm run build
- DB: backend/volvo.db (pre-seeded with motors and 100 orders)
- Logo: frontend/logo.png (provided by user or placeholder)

Deploy on Railway:
- Push this project to GitHub. In Railway create a project and deploy from GitHub.
- Configure service to run backend (root: backend) with start command: node server.js
- Ensure a build step builds frontend (npm ci && npm run build) so that frontend/dist exists before server starts.

