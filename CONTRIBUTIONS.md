# Contributions: Cello — The Organizer OS

## Project Role
**Solo Developer & Architect**
As an individual contributor, I was responsible for the entire software development lifecycle, from ideation and UI/UX design to backend configuration, testing, and deployment.

## Key Contributions

### 1. Product Design & Architecture
- Defined the core problem: Tool fragmentation in event planning.
- Designed the 8-module "Event Hub" architecture (Overview, Budget, Vendors, Tasks, Echo, Gate, Photos, Reports).
- Aligned the product with UN SDGs 8, 9, and 11.

### 2. Frontend Development (React + Vite)
- Built a responsive, mobile-first UI using Tailwind CSS and Framer Motion.
- Implemented the **Cello Echo** advanced feature: Integrated the browser-native Web Speech API for real-time transcription and wrote a custom Heuristic NLP parser to extract tasks from spoken audio.
- Developed the **Conflict Detection Engine** UI to prevent double-booking of vendors and venues.

### 3. Backend & Database (Firebase)
- Configured the Firebase project (Firestore, Auth, Storage).
- Designed the NoSQL data schema to support multi-tenant isolation.
- Wrote and deployed **Firestore Security Rules** to ensure users can only access their own data (`request.auth.uid == hostId`).

### 4. Testing & Quality Assurance
- Set up **Vitest** for unit testing.
- Wrote test suites for the Conflict Detection Engine, Burn-Rate Calculator, and Success Score formula (10/10 tests passing).
- Conducted manual end-to-end testing across desktop and mobile viewports.

### 5. DevOps & Security
- Deployed the application to Firebase Hosting.
- Managed environment variables securely (`.env`), ensuring no secrets are committed to version control.
- Resolved a critical security incident by rotating a leaked API key and scrubbing it from git history.

### 6. Documentation
- Authored the comprehensive project README, Deployment Guide, and this Contribution Log.
- Created architectural diagrams and data flow documentation.