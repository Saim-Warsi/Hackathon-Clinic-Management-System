# AI Clinic Management + Smart Diagnosis SaaS (Non-AI Version)

This submission is implemented as a **MERN stack** project with **Tailwind CSS** and **Axios**.
Per your instruction, **all AI features are intentionally excluded**.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Axios, React Router, Recharts
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT, CORS
- **Utilities:** PDFKit for prescription PDF generation

## Roles Implemented

- Admin
- Doctor
- Receptionist
- Patient

## Core Features Implemented

- JWT Authentication + role-based access control
- Role-protected dashboards
- Patient management (add/edit/view)
- Appointment management (book/cancel/status update)
- Prescription creation with medicines, dosage, notes
- Prescription PDF download endpoint
- Patient medical history timeline
- Admin analytics dashboard (patients/doctors/appointments/revenue/common diagnosis)
- Doctor personal stats dashboard

## Project Structure

- `server/` → Express + MongoDB API
- `client/` → React + Tailwind UI

## Backend Setup

1. Go to `server/`
2. Install dependencies:
   - `npm install`
3. Copy env file:
   - copy `.env.example` to `.env`
4. Update `.env` values (Mongo URI, JWT secret, admin credentials)
5. Run backend:
   - `npm run dev`

## Frontend Setup

1. Go to `client/`
2. Install dependencies:
   - `npm install`
3. Copy env file:
   - copy `.env.example` to `.env`
4. Run frontend:
   - `npm run dev`

## API Base URL

- `http://localhost:5000/api`

## Key Endpoints

- Auth: `/auth/register`, `/auth/login`, `/auth/me`
- Users/Admin: `/users`, `/users/staff`
- Patients: `/patients`, `/patients/:id`, `/patients/:id/timeline`
- Appointments: `/appointments`, `/appointments/:id/status`, `/appointments/:id/cancel`
- Prescriptions: `/prescriptions`, `/prescriptions/:id/pdf`
- Analytics: `/analytics/admin`, `/analytics/doctor`

## Build Checks Done

- Frontend build successful (`npm run build`)
- Backend module load successful (`node -e "require('./src/app')"`)

## Notes

- No AI endpoint or AI integration is included.
- Cloudinary dependency is installed but file upload is not enabled in this MVP.
