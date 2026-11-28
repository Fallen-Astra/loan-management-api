# Loan Management and Repayment Tracking System

Backend REST API for ITEC 116 (Systems Integration and Architecture 2), final project.
It manages borrowers, loan types, loan requests, repayment schedules, and payments for a small lending institution.
Borrowers request loans and follow their repayments. Loan officers review requests and record payments.

Author: Sarah R. Bernalte

## Tech stack

| Component | Technology |
|---|---|
| Framework | NestJS (Node.js, TypeScript) |
| ORM | TypeORM |
| Database | MySQL (MariaDB from XAMPP) |
| Authentication | JWT (@nestjs/jwt), passwords hashed with bcryptjs |
| Validation | class-validator, class-transformer |
| Email | Nodemailer (optional) |
| API testing | Postman |

## Features

- Registration with email verification, login with a JWT, and protected routes
- Role-based access: Borrower and Loan Officer
- Loan types with an interest rate and a maximum term
- Loan requests with approval or rejection by a loan officer
- Repayment schedule generated on approval (monthly installments, simple interest)
- Payment recording per installment, with Partial, Paid, and Completed statuses
- Notifications stored in the database and sent by email

## Prerequisites

- Node.js (LTS)
- MySQL or MariaDB (XAMPP works, with phpMyAdmin)

## Run it locally

1. Clone the repository and open the project folder.
2. Create an empty database named `loan_management`.
3. Install the packages:
   ```
   npm install
   ```
4. Create a `.env` file in the project root with these keys (use your own values):
   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD=
   DB_NAME=loan_management
   PORT=3000
   JWT_SECRET=use-a-long-random-text
   JWT_EXPIRES_IN_SECONDS=3600
   APP_BASE_URL=http://localhost:3000
   OFFICER_EMAIL=officer@example.com
   OFFICER_PASSWORD=choose-a-password
   MAIL_USER=
   MAIL_PASS=
   ```
5. Start the API:
   ```
   npm run start:dev
   ```
6. The API runs at `http://localhost:3000/api/v1`.

On the first start the tables are created automatically, the two roles are added, and a loan officer account is created from `OFFICER_EMAIL` and `OFFICER_PASSWORD`.

To start with the sample data instead, import `docs/loan_management.sql` into the empty `loan_management` database.

### Email

`MAIL_USER` and `MAIL_PASS` are optional (a Gmail address and app password). When they are empty, no email is sent and the verification link is printed in the server log. Open that link in a browser to verify the account.

## API overview

All paths start with `/api/v1`.

| Resource | Endpoints |
|---|---|
| Auth | `POST /auth/login`, `GET /auth/verify-email`, `GET /auth/profile` |
| Users | `POST /users`, `GET /users`, `GET /users/{id}`, `PATCH /users/{id}`, `DELETE /users/{id}`, `GET /users/{id}/notifications` |
| Roles | `GET /roles` |
| Loan types | `GET /loan-types`, `GET /loan-types/{id}`, `POST /loan-types`, `PUT /loan-types/{id}`, `DELETE /loan-types/{id}` |
| Loans | `GET /loans`, `GET /loans/{id}`, `POST /loans`, `PATCH /loans/{id}`, `DELETE /loans/{id}`, `GET /loans/{id}/repayment-schedules` |
| Payments | `GET /repayment-schedules/{id}/payments`, `POST /repayment-schedules/{id}/payments` |

Only `POST /users`, `POST /auth/login`, and `GET /auth/verify-email` are public. Every other route needs the header `Authorization: Bearer <token>`.

## Testing with Postman

1. Import `docs/Loan_Management_API.postman_collection.json`.
2. Register the borrower once with `POST /users` using the email `juan@example.com` and the password `Password123`, then open the verification link from the server log.
3. Make sure the loan officer in your `.env` is `officer@example.com` with the password `Officer@12345`, because the collection logs in with those demo accounts.
4. Run the collection with the Collection Runner. Every request has checks for its expected status code.

## Project structure

```
src/
  auth/                 registration, login, guards, seed
  common/               role names, decimal transformer
  loan-types/           loan type module
  loans/                loan module
  mail/                 email sending
  notifications/        notification entity
  payments/             payment module
  repayment-schedules/  repayment schedule entity
  roles/                role module
  users/                user module
docs/                   SQL export and Postman collection
```
