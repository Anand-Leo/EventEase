# 🎟️ EventEase — Event Ticket Booking System

EventEase is a full-stack event ticket booking application that enables users to discover upcoming events, search and filter events, book tickets, and manage their reservations. Administrators can manage events, ticket availability, and customer bookings through a dedicated dashboard.

## Features

### Customer Features

- Secure user registration and login
- JWT-based authentication
- Upcoming event discovery
- Advanced search and filtering
- Real-time seat availability during booking
- Multiple ticket booking
- Automatic booking price calculation
- Personal booking history
- Ticket cancellation and seat restoration
- Responsive dark-themed user interface

### Administrator Features

- Dedicated administrator dashboard
- Create, update and delete events
- Add available seats
- Monitor customer bookings
- View booking statistics
- Role-based access control

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML5, CSS3 |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | SQLite, Better-SQLite3 |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Routing | React Router |
| Icons | Lucide React |
| Testing | Jest, Supertest |
| Version Control | Git, GitHub |

## Project Architecture

```text
EventEase/
├── backend/
│   ├── database/
│   │   ├── db.js
│   │   └── seed.js
│   ├── middleware/
│   ├── routes/
│   ├── tests/
│   ├── app.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
├── prompts/
├── screenshots/
├── .gitignore
├── TEST_REPORT.md
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js 22.12+ or a compatible newer version
- npm
- Git

### 1. Clone the Repository

```bash
git clone <https://github.com/Anand-Leo/EventEase.git>
cd EventEase
```

### 2. Backend Setup

```bash
cd backend
npm ci
```

Create a `.env` file inside the backend directory:

```env
PORT=8080
JWT_SECRET=replace_with_a_secure_random_secret
ADMIN_PASSWORD=replace_with_a_strong_password
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Initialize the database and sample events:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

Backend URL:

```text
http://127.0.0.1:8080
```

### 3. Frontend Setup

Open a separate terminal from the project root:

```bash
cd frontend
npm ci
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://127.0.0.1:8080/api
```

Start the frontend:

```bash
npm run dev
```

Open the URL displayed by Vite in your browser.

### 4. Administrator Access

The database seed script creates an administrator account.

- Email: `admin@eventease.com`
- Password: The `ADMIN_PASSWORD` configured before initial seeding.

Regular customers can create accounts through the registration page.

## API Documentation

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |

### Event Management

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/events` | Authenticated |
| GET | `/api/events/search` | Authenticated |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |
| POST | `/api/events/:id/book` | Authenticated |

### Booking Management

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/bookings/me` | Authenticated |
| GET | `/api/bookings` | Admin |
| POST | `/api/bookings/:id/cancel` | Booking owner |

Protected endpoints require an authorization header:

```text
Authorization: Bearer <JWT_TOKEN>
```

### Event Search Parameters

- name
- venue
- category
- startDate
- endDate
- minPrice
- maxPrice

### Example Ticket Booking Request

```json
{
  "tickets": 2
}
```

### Example Add Seats Request

```json
{
  "seats": 50
}
```

## Database Design

The application uses three relational database tables:

| Table | Purpose |
|---|---|
| users | User accounts, authentication and roles |
| events | Event information, pricing and available seats |
| bookings | Customer reservations, ticket quantities, total prices and booking status |

SQLite transactions ensure that seat availability and booking records remain consistent during booking and cancellation operations.

## Business Rules

- Event codes must be unique.
- Ticket quantities must be positive integers.
- Bookings cannot exceed available seats.
- Past events cannot be booked.
- Booking prices are preserved at the time of reservation.
- Only booking owners can cancel their reservations.
- Cancellation is permitted only before the event starts.
- Cancelled bookings restore available seats.
- Duplicate cancellations are prevented.
- Administrative operations require administrator authorization.
- Events with existing booking history cannot be deleted.
- Transactional operations prevent concurrent overbooking.

## Test-Driven Development

EventEase was developed using a test-driven approach for core backend functionality.

The development process included:

1. Red — Write tests for expected functionality before implementation.
2. Green — Implement functionality to satisfy the tests.
3. Refactor — Improve implementation and maintainability while preserving test results.

The Git commit history records test creation and subsequent feature implementation.

### Run Automated Tests

```bash
cd backend
npm test
```

### Test Results

| Metric | Result |
|---|---|
| Test Suites | 3/3 passed |
| Total Tests | 48 |
| Passed | 48 |
| Failed | 0 |
| Pass Rate | 100% |

Test coverage includes authentication, authorization, event management, booking validation, cancellation, concurrent booking requests and database consistency.

Detailed results are available in [TEST_REPORT.md](TEST_REPORT.md).

## Production Build

```bash
cd frontend
npm run build
```

The production build is generated in the `frontend/dist` directory.

## Application Screenshots

### Login Page
![Login](screenshots/01-login.png)

### Registration Page
![Registration](screenshots/02-register.png)

### Event Discovery Dashboard
![Dashboard](screenshots/03-dashboard.png)

### Advanced Search and Filters
![Search Filters](screenshots/04-search-filter.png)

### Ticket Booking
![Booking](screenshots/05-booking.png)

### My Tickets
![My Tickets](screenshots/06-my-tickets.png)

### Administrator Dashboard
![Admin Dashboard](screenshots/07-admin-dashboard.png)

### Create Event
![Create Event](screenshots/08-create-event.png)

### Administrator Booking Records
![Admin Bookings](screenshots/09-admin-bookings.png)

### Mobile Responsive View
![Mobile View](screenshots/10-mobile-view.png)


## Security Measures

- Password hashing using bcrypt
- JWT authentication
- Role-based authorization
- Server-side input validation
- Parameterized database queries
- Transactional booking and cancellation
- Environment-based configuration
- Sensitive local files excluded from version control

## My AI Usage

### AI Tool Used

ChatGPT by OpenAI.

**AI Co-authorship Note:** All AI-assisted commits use the co-author email format specified in the assessment guidelines. GitHub may associate this email address with an existing account (@ai, Andrey Sitnik). The AI tool used for this project was ChatGPT by OpenAI, not the individual associated with that GitHub account.

### How AI Was Used

ChatGPT assisted with:

- Understanding assessment requirements
- Planning the application architecture
- Generating and refining backend and frontend code
- Designing automated test cases
- Implementing authentication and authorization
- Designing responsive user interfaces
- Debugging errors and troubleshooting
- Improving Git repository organization
- Preparing project documentation

AI-generated suggestions were implemented and tested locally throughout development.

### Reflection

AI assistance helped accelerate development and provided guidance on full-stack architecture, testing, debugging and version control. The development process also provided practical experience with React, Express, SQLite, JWT authentication and transactional database operations.

Local execution, testing and verification were important for identifying issues and confirming that the implemented features worked as expected.

AI-assisted commits include co-author attribution. Conversation records are maintained in the `prompts/` directory for transparency.

## Future Enhancements

- Online payment gateway integration
- QR-code-based ticket verification
- Email booking confirmations
- Event image uploads
- Advanced analytics
- Cloud deployment

## Developer

**Anand Pal**

Developed as a full-stack software development assessment project.

---

**EventEase — Discover. Book. Experience.**