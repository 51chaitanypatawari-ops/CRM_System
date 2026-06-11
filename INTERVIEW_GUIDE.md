# Internship Technical Interview Prep Guide

This document acts as your reference guide for presenting and defending this project during your hiring review. Reviewers appreciate candidates who can justify their technical decisions, explain their code simply, and show a clear understanding of trade-offs.

---

## 1. The 5-Minute Project Walkthrough Script

When asked: *"Walk us through your project and explain how it is built,"* follow this structured 3-part script:

1.  **Overview & User Flow (60 seconds):**
    > *"I built a Customer Support CRM designed to manage customer ticket pipelines. A customer support flow starts when an agent logs a new issue using the Create Ticket page. This generates a clean sequential ID like `TKT-001`. The agent is redirected to the main Dashboard where they see cards displaying aggregate statistics (Total, Open, In Progress, Closed) alongside a real-time list of all active tickets. They can immediately filter tickets by status or search across multiple text fields using a debounced search bar. Clicking any ticket takes them to a Details page to update status or record internal team notes in a chronological log."*

2.  **Backend Architecture (90 seconds):**
    > *"On the backend, I used FastAPI, SQLAlchemy, and SQLite. I kept the database layer lightweight with two tables: `tickets` and `notes`, linked via the custom `ticket_id` string as a foreign key. The backend implements input validation using Pydantic schemas, which prevents invalid email structures or malformed updates from reaching the database. To generate ticket IDs sequentially (like TKT-001, TKT-002), I wrote a thread-safe helper that queries the maximum auto-incremented primary key in the database rather than a simple count, avoiding conflicts if intermediate tickets are ever deleted."*

3.  **Frontend Implementation (90 seconds):**
    > *"For the frontend, I built a Single Page Application using React, Vite, Tailwind CSS, and React Router. I avoided heavy external state management libraries like Redux or Zustand, opting instead for React hooks like `useState` and `useEffect` to manage and lift state where necessary. In `Dashboard.jsx`, I wrote a custom debounced search effect that prevents firing excessive API requests on every single keypress, preserving server bandwidth. The styling is utility-first with Tailwind, focusing on a clean, professional aesthetic similar to Notion or Linear—using soft shadows, clear spacing, and intuitive status badge coloring."*

4.  **Wrap-up (30 seconds):**
    > *"Both applications are decoupled, making them fully independent. The backend CORS policies allow origins flexibly, and the api layer is configured to load production URLs dynamically from environment variables, making it ready to deploy instantly to Railway and Vercel."*

---

## 2. Key Design Decisions & Justifications

Be ready to explain **why** you chose these patterns instead of more complex ones.

### Decision 1: Using SQLite instead of PostgreSQL or MySQL
*   **Justification:** *"Since this is a customer CRM intended for lightweight assessment, SQLite is the ideal choice. It runs out of the box without requiring the reviewer to install, run, or configure a Docker container, local database server, or host connection details. The database file `tickets.db` is created automatically on application startup. For a production environment, changing to PostgreSQL requires simply swapping the `DATABASE_URL` environment variable to a PostgreSQL URI inside `.env`, as SQLAlchemy abstracts the database dialect anyway."*

### Decision 2: Querying Max ID to generate Ticket IDs (`TKT-001`)
*   **Justification:** *"Rather than using a simple count of tickets in the database (which would create duplicate IDs if tickets are deleted) or generating random UUIDs (which are long and hard for human support agents to read), I query the database for `func.max(Ticket.id)`. If the database is empty, it starts at 1, and each subsequent ticket increments this ID (e.g. `TKT-002`, `TKT-015`). This ensures the ticket ID is short, sequential, unique, and highly professional."*

### Decision 3: Keeping React State Local instead of using Redux/Zustand
*   **Justification:** *"Introducing global state management for a 3-page CRM introduces unnecessary boilerplate and complexity. Keeping state in pages like `Dashboard.jsx` and passing it to stateless presentation components like `TicketTable.jsx` makes the React component tree simpler to understand and debug. It aligns with React's core philosophy of single-directional data flow and is easily explainable in a few minutes."*

---

## 3. Likely Interview Q&A Cheatsheet

### Q1: "How does your search functionality work? Is it efficient?"
*   **Answer:** *"The search runs on the database layer. In `routes/tickets.py`, when a user types a query, FastAPI passes it to the `get_tickets` endpoint. SQLAlchemy compiles this into a SQL query using the `.ilike(pattern)` operator. It searches across `ticket_id`, `customer_name`, `customer_email`, `subject`, and `description` in a single combined SQL OR statement. To prevent overloading the database during active typing, the React frontend uses a `setTimeout` debouncer inside `useEffect` that delays the API request by 250ms until the user pauses typing."*

### Q2: "What happens if two users try to create a ticket at the exact same millisecond? Can they get duplicate IDs?"
*   **Answer:** *"In our SQLite setup, database writes are sequential because SQLite locks the database file during writes. In the FastAPI endpoint, the ID generation and ticket insertion happen within the same database session transaction. If a session is open, SQLAlchemy holds the transaction lock until `db.commit()` is called. In a larger production environment with a database like PostgreSQL, we would handle concurrency by using database sequences or auto-incrementing serial columns, allowing the database to safely assign the next integer ID natively during row insertion."*

### Q3: "How does the backend validate input emails?"
*   **Answer:** *"I implemented Pydantic field validators on schemas. In `schemas.py`, the `TicketBase` schema has a validator method `@field_validator("customer_email")`. It checks if the email contains an `@` symbol and a domain extension `.` after the `@`. If this condition isn't met, Pydantic throws a validation error, and FastAPI automatically returns a `422 Unprocessable Entity` response to the client containing a descriptive error message. On the frontend, I also run a regex validator on form submission to capture errors before making an API call, improving UX."*

### Q4: "Why are notes linked to `ticket_id` (the string) rather than `id` (the integer primary key)?"
*   **Answer:** *"I chose to link notes to the `ticket_id` string (like `TKT-001`) because it makes debugging and exporting note logs highly readable. When querying notes directly in the database, we can immediately see which ticket they belong to without having to perform a join on the tickets table. We set up an indexed ForeignKey with a cascade delete cascade constraint, meaning if a ticket is deleted, its notes are automatically removed by SQLite."*

### Q5: "If this CRM grows to thousands of tickets, what changes would you make first?"
*   **Answer:** *"I would implement three major changes:*
    1.  * **Pagination:** *Currently, `GET /api/tickets` returns all matching tickets. I would add `limit` and `offset` query parameters to fetch tickets in chunks (e.g. 50 at a time).*
    2.  * **Indexes:** *I would add database indexes on columns frequently searched or filtered (such as `status` and `customer_name`).*
    3.  * **PostgreSQL Migration:** *For high concurrency and write loads, SQLite is less suitable, so I would swap it for PostgreSQL."*
