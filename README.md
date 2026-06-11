# Customer Support Ticket CRM

A modern, high-quality, and lightweight Customer Support Ticket CRM portal built as a technical hiring assessment. The application allows customer support agents to view, search, and manage incoming support tickets, change ticket statuses, and write internal team notes.

## Project Features
*   **Create Ticket Form:** Client-side validation, clean interface, and auto-generated ticket ID (e.g. `TKT-001`).
*   **Ticket Dashboard:** Real-time metrics cards, search capabilities, status filtering, and sorting by created date.
*   **Ticket Details Page:** Full customer metadata display, interactive ticket status updates, and a chronological internal timeline logs feed.
*   **API Framework:** FastAPI backend with Pydantic schema validation, SQLAlchemy, and SQLite database storage.

---

## Tech Stack
*   **Backend:** FastAPI, SQLAlchemy, SQLite, Pydantic, Uvicorn
*   **Frontend:** React (Vite), Tailwind CSS, React Router, Axios
*   **Deployments:** Ready for Railway (Backend) & Vercel (Frontend)

---

## Project Structure
```text
crmsystem/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   └── tickets.py      # Ticket & Note controller routes
│   │   ├── database.py         # SQLAlchemy engine and session dependency
│   │   ├── main.py             # FastAPI entrypoint, middleware, database init
│   │   ├── models.py           # Database tables (Ticket & Note models)
│   │   ├── schemas.py          # Pydantic validation & response schemas
│   │   └── ticket_utils.py     # Unique sequential ticket ID generator
│   ├── .env.example            # Environment variables configuration template
│   └── requirements.txt        # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NoteList.jsx     # Timeline notes history list
│   │   │   ├── SearchBar.jsx    # Input element for filter search
│   │   │   ├── StatusFilter.jsx # Dashboard status filter tabs
│   │   │   ├── TicketStats.jsx  # Summary metrics counter widgets
│   │   │   └── TicketTable.jsx  # Dashboard lists rows representation
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx    # Main portal dashboard page
│   │   │   ├── CreateTicket.jsx # Clean form for ticket creation
│   │   │   └── TicketDetails.jsx# Metadata details and updates page
│   │   ├── services/
│   │   │   └── api.js           # Axios client instances and endpoint methods
│   │   ├── App.jsx              # Main routing configurations and global layout
│   │   ├── index.css            # Tailwind directives and custom resets
│   │   └── main.jsx             # React client mount bootstrapping
│   ├── package.json             # Frontend packages
│   ├── vite.config.js           # Vite development server and API proxies setup
│   ├── tailwind.config.js       # Tailwind CSS variables configuration
│   └── postcss.config.js        # PostCSS build tool configuration
└── README.md
```

---

## Installation & Local Development

### 1. Prerequisite
Ensure you have **Python 3.10+** and **Node.js 18+** installed on your local computer.

### 2. Backend Setup
1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Create a virtual environment and activate it:
    *   **Windows (PowerShell):**
        ```powershell
        python -m venv venv
        .\venv\Scripts\Activate.ps1
        ```
    *   **Mac/Linux:**
        ```bash
        python -m venv venv
        source venv/bin/activate
        ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Copy environment variables file:
    ```bash
    cp .env.example .env
    ```
5.  Run the API development server:
    ```bash
    uvicorn app.main:app --reload
    ```
    The backend server will run on `http://localhost:8000`. You can access interactive Swagger documentation at `http://localhost:8000/docs`.

### 3. Frontend Setup
1.  Open a new terminal session and navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install packages:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
    The React application will launch on `http://localhost:3000`.

---

## Core API Documentation

### Tickets Enpoint (`/api/tickets`)

*   **`POST /api/tickets`**: Submit a new customer ticket.
    *   *Body*: `{ "customer_name": "...", "customer_email": "...", "subject": "...", "description": "..." }`
*   **`GET /api/tickets`**: List tickets. Supports optional search and status filtering.
    *   *Query Parameters*:
        *   `search` (string): Matches ID, name, email, subject, description.
        *   `status` (string): Options include `Open`, `In Progress`, `Closed`.
*   **`GET /api/tickets/{ticket_id}`**: Retrieve detailed ticket info along with associated timeline notes.
*   **`PUT /api/tickets/{ticket_id}`**: Update the ticket's state or add internal team comments.
    *   *Body*: `{ "status": "In Progress", "note_text": "Customer contacted to verify error details." }` (All properties optional, but at least one must be provided).

---

## Deployment Instructions

### Backend (Railway)
1.  Sign in to [Railway](https://railway.app/).
2.  Click **New Project** -> **Deploy from GitHub repository**.
3.  Select your repository and choose the `backend` folder as the root directory (or let Railway auto-detect, setting the Root Directory setting to `backend` in the project settings panel).
4.  Add Environment Variables in Railway settings:
    *   `DATABASE_URL`: `sqlite:///./tickets.db` (For permanent SQL databases on production, attach a PostgreSQL database plugin and map the URL).
    *   `PORT`: `8000`
5.  Railway will automatically detect the Python project and launch it using `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

### Frontend (Vercel)
1.  Sign in to [Vercel](https://vercel.com/).
2.  Click **Add New...** -> **Project**.
3.  Import your GitHub repository.
4.  Configure the Vercel project settings:
    *   **Framework Preset:** Vite
    *   **Root Directory:** `frontend`
    *   **Environment Variables:** Add `VITE_API_URL` with your Railway production URL (e.g. `https://your-backend-railway.up.railway.app/api`).
5.  Click **Deploy**. Vercel will build your static files and host them securely with SSL enabled.
