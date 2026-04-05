# Finance Dashboard Project (My Internship Assignment)

Hi, this is my backend for the finance dashboard. I made this using Node.js and MongoDB. It helps to track income and expenses and also has roles for different users.

## How to setup and run this

1.  **Installing stuff**: First you need to install all packages. Run this:
    ```bash
    npm install
    ```

2.  **Database**: I am using MongoDB. If you dont have MongoDB, my code will start a "memory" database automatically so you can still check my work.

3.  **Demo Data**: To see some data in the dashboard, run my seed script:
    ```bash
    npm run seed
    ```
    This creates 3 users: `admin@finance.com`, `analyst@finance.com`, and `viewer@finance.com`. Password for all is `password123`.

4.  **Start Server**: Run this to start it:
    ```bash
    npm run dev
    ```
    The server will run on `http://localhost:8080`.

## About my API (Endpoints)

I have made many routes for different things:

### 1. Authontication
-   `POST /api/auth/register`: To make new account.
-   `POST /api/auth/login`: To get token (I used JWT).

### 2. Transactions
-   `GET /api/transactions`: View all your money records. You can also filter by category or date.
-   `POST /api/transactions`: To add new record (only for Admin).
-   `DELETE /api/transactions/:id`: To delete record. I changed this to "hard delete" so it really deletes from DB.

### 3. Dashboard Data
-   `GET /api/dashboard/summary`: This shows total income, total expense and net balance. I used Mongo aggregation for this.
-   `GET /api/dashboard/trends`: Shows data for last few months.

## My Assumptions and Tradeoffs

-   **Role Based Access**: I assumed that only Admin can add or delete transactions. Viewers can only see things.
-   **Security**: I used `bcryptjs` to hash password because storing plane text is bad.
-   **Error Handling**: I made a special `AppError` class so my errors always look the same and are easy to read for frontend team.
-   **Hard Delete**: First I had soft delete, but then I changed it to hard delete to keep the database clean and simple.

## Technical Details (Middelware)
-   I used `express-rate-limit` so people cannot spam my API.
-   `zod` is used for validation of incoming data to avoid bugs.
-   I used `jsonwebtoken` (JWT) for secure login.

Hope you like my project! I tried to keep the code clean and easy to understand.
