# LostLink – Campus Lost and Found Management System

## Project Overview

LostLink is a web-based campus lost and found management system designed to help students and other campus users report missing items, search for found items, and submit claims.

The system also allows student organizations to manage surrendered found items, verify claims, and coordinate the return of belongings.

This project is developed as the final project for **ITEC 116 – Systems Integration and Architecture 2**.

## Technology Stack

- **Backend Framework:** NestJS
- **Programming Language:** TypeScript
- **ORM:** TypeORM
- **Database:** MySQL / MariaDB
- **Authentication:** JWT
- **API Testing:** Postman
- **Version Control:** Git and GitHub

## User Roles

- **Regular User:** Reports missing items, searches found items, and submits claims.
- **Student Organization:** Registers surrendered found items, verifies claims, and handles item returns.
- **Administrator:** Manages users, organizations, and overall system records.

## Project Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Backend Folder

```bash
cd LostLink/backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the backend root directory.

Example configuration:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=lost_link
```

Configure the values according to your local database setup.

### 5. Create the Database

Using phpMyAdmin or your MariaDB client, create a database named:

```sql
CREATE DATABASE lost_link;
```

### 6. Run the Backend

Development mode:

```bash
npm run start:dev
```

The backend runs at:

```text
http://localhost:3000
```

## Development

The backend is being developed using NestJS modules, controllers, services, TypeORM entities, and DTOs.

The database connection is configured through environment variables.

## Security

- Environment variables are stored in `.env`.
- `.env` files are excluded from Git tracking.
- Passwords must be securely hashed before database storage.
- JWT authentication will protect authorized endpoints.
- Input validation is applied to incoming requests.

## Project Status

Backend development is ongoing. Authentication, CRUD modules, API endpoints, and testing will be implemented as development progresses.

## License

This project is developed for academic purposes as part of ITEC 116.
