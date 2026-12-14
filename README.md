# RateNest — Store Rating Management System

A full-stack internship challenge implementation using **React**, **Express.js**, and **MySQL**.

## Features

### System administrator
- Dashboard counts for users, stores, and ratings.
- Create administrator, normal-user, and store-owner accounts.
- Register stores and assign them to store owners.
- Search and sort user/store listings.
- View owner average ratings in the user directory.

### Normal user
- Public signup and shared login.
- Browse and search stores by name/address.
- View average store rating and their own submitted rating.
- Submit or update one rating per store.
- Change password.

### Store owner
- View assigned store rating averages and rating counts.
- View customers who submitted ratings.
- Change password.

### Security and validation
- Password hashes use bcrypt.
- JWT authentication and server-side role authorization.
- Parameterized SQL queries.
- Helmet security headers.
- Server-side validation for names, emails, addresses, passwords, and ratings.
- Database uniqueness rule prevents duplicate user/store ratings.

## Requirements

- Node.js 18 or later
- MySQL 8 or compatible MySQL release
- npm

## 1. Create the database

Open MySQL Workbench or the MySQL command line and run:

```sql
SOURCE /absolute/path/to/store-rating-system/database/schema.sql;
```

Alternatively, open `database/schema.sql` and execute its contents.

## 2. Configure the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and update the database credentials and JWT secret.

```bash
cp .env.example .env
```

Create the initial administrator:

```bash
npm run seed
```

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

Health check: `http://localhost:5000/api/health`.

## 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` if you want to customize the API URL.

```bash
cp .env.example .env
```

Start React:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Initial administrator login

The default values in `backend/.env.example` are:

- Email: `admin@example.com`
- Password: `Admin@123`

These are development defaults only. Change them before creating the administrator and never commit your real `.env` file.

## Recommended first-time test flow

1. Sign in as the seeded administrator.
2. Open User management and create a Store Owner account. Use a name with at least 20 characters.
3. Create a store and assign it to that owner.
4. Log out and create a normal user through the signup page.
5. Browse stores and submit a rating from 1 to 5.
6. Log in as the owner to review the submitted ratings.
7. Log back in as the administrator to review dashboard totals and listings.

## API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/signup` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| PUT | `/api/auth/password` | Authenticated |
| GET | `/api/admin/dashboard` | Admin |
| POST | `/api/admin/users` | Admin |
| GET | `/api/admin/users` | Admin |
| GET | `/api/admin/users/:id` | Admin |
| POST | `/api/admin/stores` | Admin |
| GET | `/api/admin/stores` | Admin |
| GET | `/api/stores` | Normal user |
| POST | `/api/stores/:storeId/ratings` | Normal user |
| GET | `/api/stores/owner/dashboard` | Store owner |

Protected requests use:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## Database design

- `users`: account identity, login hash, and role.
- `stores`: store details and the assigned owner (`users.id`).
- `ratings`: one rating per user/store pair.

The unique key on `(user_id, store_id)` makes the one-rating-per-store rule enforceable at database level. Updating a rating uses an upsert.

## GitHub submission

Before pushing:

1. Keep `.env` files out of Git.
2. Use `.env.example` files with placeholder values.
3. Do not commit database passwords, JWT secrets, or real user data.
4. Test the three roles locally.
5. Add screenshots of your own running application to the README if your submission allows them.

Suggested repository name: `store-rating-management-system`.

## Notes / possible extensions

This implementation is a complete challenge baseline. For a production deployment, consider adding pagination, rate limiting, refresh-token/session revocation, email verification, audit logs, automated tests, and a deployment-specific secret manager. The challenge's admin list filters are implemented as a combined search field plus role filter.
