# Luz – Appointment Scheduling System

Luz is a full-stack web application for appointment scheduling
and management in small businesses.

Customers can book appointments based on real-time availability,
while business owners can manage bookings through a secure dashboard.

## Key Features

- Customer booking without registration.
- Business owner dashboard with appointment management and cancellation.
- Dynamic availability calculation based on business hours,
  service duration, and existing appointments.
- Timezone-aware scheduling with UTC storage.
- Server-side validation and appointment conflict detection.
- Session-based authentication, BCrypt password hashing, and CSRF protection.
- Business-level authorization and data isolation.
- Transactional operations and relational database constraints.

## Screenshots

### Customer Booking

Select a service, choose a date, and view available time slots.

![Booking Page](docs/screenshots/booking-page.png)

### Booking Details

Enter customer details to complete the appointment booking.

![Booking Form](docs/screenshots/booking-form.png)

### Booking Confirmation

Receive confirmation after a successful appointment booking.

![Booking Confirmation](docs/screenshots/booking-confirmation.png)

### Business Owner Login

Secure authentication for business owners.

![Owner Login](docs/screenshots/login-page.png)

### Owner Dashboard

View, filter, and cancel appointments by date and status.

![Owner Dashboard](docs/screenshots/owner-dashboard.png)

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Backend | Java 21, Spring Boot, Spring Web |
| Frontend | React, TypeScript, React Router, Vite |
| Database | PostgreSQL, Spring Data JPA, Hibernate, Flyway |
| Security | Spring Security |
| Testing | JUnit 5, Mockito, MockMvc |
| Tools | Maven, npm, Git |

## System Architecture

Luz follows a layered architecture that separates HTTP handling,
business logic, and data access.

```mermaid
flowchart LR
    A[React Frontend] <-->|HTTP / JSON| B[Spring Security]
    B <--> C[Controllers]
    C <--> D[Services]
    D <--> E[Repositories]
    E <--> F[(PostgreSQL)]
```

### Database Design

- Business-specific data is isolated using business identifiers.
- Appointment prices and durations are preserved at booking time.
- Cancelled appointments are retained for historical records.
- Database schema changes are managed through Flyway migrations.

## Getting Started

### Prerequisites

- Linux or WSL
- Java 21
- Node.js 24, npm, and nvm
- PostgreSQL 16
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YanivDah/luz.git
cd luz
```

### 2. Database Setup

With PostgreSQL running, create a database and a dedicated user:

```bash
sudo -u postgres createuser --pwprompt luz_app
sudo -u postgres createdb --owner=luz_app luz
```

### 3. Run the Backend

```bash
cd backend
export DB_PASSWORD='your_database_password'
./mvnw spring-boot:run
```

Flyway automatically creates the database schema.

### 4. Load Demo Data

With the backend running, execute from the repository root:

```bash
psql -h localhost -U luz_app -d luz \
    -v ON_ERROR_STOP=1 \
    --single-transaction \
    -f database/seed.sql
```

The script initializes a demo business, services, operating hours,
and an owner account. It supports repeated sequential execution
without creating duplicate demo records.

### 5. Run the Frontend

From the repository root:

```bash
nvm install
nvm use
cd frontend
npm ci
npm run dev
```

### Demo Access

| Page | URL |
| --- | --- |
| Customer Booking | http://localhost:5173/book |
| Owner Login | http://localhost:5173/signin |
| Owner Dashboard | http://localhost:5173/dashboard |

Demo owner credentials:

- Email: `demo@luz.example`
- Password: `LuzDemo123!`

For local demonstration only.

## Testing

Automated backend tests cover availability calculation,
authorization, appointment cancellation, and service operations.

The application has also been manually tested end-to-end,
including installation on a clean database.

Backend (requires PostgreSQL and DB_PASSWORD):

```bash
cd backend
./mvnw test
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

## Documentation

Design documents include both implemented and planned functionality.

- [Requirements](docs/requirements.md)
- [Database Design](docs/database-design.md)
- [API Design](docs/api-design.md)
- [User Flows](docs/user-flows.md)
- [Wireframes](docs/wireframes.md)
- [Appointment Cancellation ADR](docs/adr/0001-appointment-cancellation.md)

## Roadmap

- [ ] Secure customer-side appointment cancellation.
- [ ] Service and business hours management.
- [ ] Availability exceptions and special closures.
- [ ] Concurrency-safe appointment booking.
- [ ] Expanded automated test coverage.
- [ ] Responsive UI and improved user experience.
- [ ] Production deployment.