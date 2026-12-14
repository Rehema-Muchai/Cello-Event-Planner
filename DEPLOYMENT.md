# Deployment Guide: Cello — The Organizer OS

## Overview
Cello is deployed as a serverless Single Page Application (SPA) using Firebase. This document outlines the architecture, local setup, and deployment process.

## Architecture
- **Frontend:** React 18 + Vite, hosted on Firebase Hosting (Global CDN).
- **Backend/Database:** Firebase Firestore (NoSQL) for real-time data sync.
- **Authentication:** Firebase Auth (Email/Password).
- **Storage:** Firebase Storage for receipts and media.
- **Testing:** Vitest for unit tests, Firebase Emulator for security rules.

## Prerequisites
- Node.js (v18 or higher)
- npm
- Firebase CLI (`npm install -g firebase-tools`)

## Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Rehema-Muchai/Cello-Event-Planner.git
   cd cello-planner