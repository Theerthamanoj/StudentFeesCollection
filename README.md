# Student Fee Collection

![CI](https://github.com/<your-username>/StudentFeeCollection/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20-brightgreen)
![License](https://img.shields.io/badge/license-ISC-blue)

A lightweight full-stack web application to capture, manage, and track student fee payments. Built with a vanilla HTML/CSS/JS frontend and an Express REST backend — no database setup required.

---

## Features

- **Elegant form UI** — collect student name, student ID, class, and fee amount in a clean, responsive form
- **Live records table** — instantly see all fee entries with running totals and per-record summaries
- **Full CRUD via REST API** — create, read, update, and delete records through well-defined JSON endpoints
- **Zero-database setup** — records are persisted to a local `data/fees.json` file; no external service needed
- **CI pipeline** — GitHub Actions automatically builds and tests every push and pull request

---

## Project Structure

```
StudentFeeCollection/
├── .github/
│   └── workflows/
│       └── ci.yml          # GitHub Actions CI pipeline
├── __tests__/
│   └── server.test.js      # Jest + Supertest API tests
├── data/
│   └── fees.json           # Persistent fee records (auto-created)
├── public/
│   ├── index.html          # Frontend markup
│   ├── styles.css          # Styling
│   └── app.js              # Frontend logic
├── jest.config.js
├── package.json
└── server.js               # Express server + REST API
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v20 or later
- npm v10 or later

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/StudentFeeCollection.git
cd StudentFeeCollection

# 2. Install dependencies
npm install

# 3. Start the application
npm start
```

Open your browser and navigate to **http://localhost:3000**.

### Custom Port

Set the `PORT` environment variable to run on a different port:

```bash
PORT=8080 npm start
```

---

## REST API

The backend exposes a JSON REST API under `/api/fees`.

| Method | Endpoint         | Description            |
|--------|------------------|------------------------|
| GET    | /api/fees        | List all fee records   |
| GET    | /api/fees/:id    | Get a single record    |
| POST   | /api/fees        | Create a new record    |
| PUT    | /api/fees/:id    | Update a record        |
| DELETE | /api/fees/:id    | Delete a record        |

### Example: Create a record

```bash
curl -X POST http://localhost:3000/api/fees \
  -H "Content-Type: application/json" \
  -d '{
    "studentName": "Asha Rao",
    "studentId": "STU-101",
    "className": "10-A",
    "fees": 25000
  }'
```

**Response `201 Created`:**

```json
{
  "id": "1782992312731",
  "studentName": "Asha Rao",
  "studentId": "STU-101",
  "className": "10-A",
  "fees": 25000,
  "createdAt": "2026-07-03T10:00:00.000Z"
}
```

### Request body fields

| Field         | Type   | Required | Constraints              |
|---------------|--------|----------|--------------------------|
| `studentName` | string | Yes      | Non-empty                |
| `studentId`   | string | Yes      | Non-empty                |
| `className`   | string | Yes      | Non-empty                |
| `fees`        | number | Yes      | Non-negative number      |

---

## Available Scripts

| Script        | Description                                  |
|---------------|----------------------------------------------|
| `npm start`   | Start the production server                  |
| `npm run dev` | Start the server in development mode         |
| `npm run build` | Validate JavaScript syntax (CI build check) |
| `npm test`    | Run the Jest test suite with coverage        |

---

## Testing

```bash
npm test
```

Jest runs all tests in `__tests__/` and generates a coverage report in `coverage/`.

Current coverage: **77% statements**, **84% branches** across `server.js`.

---

## CI Pipeline

Every push to `main`/`master` and every pull request triggers the GitHub Actions workflow at [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

1. **Build** — installs dependencies and validates JavaScript syntax
2. **Test** — runs the full Jest suite (depends on build passing)

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes and ensure tests pass: `npm test`
4. Push the branch and open a pull request against `main`

Please keep pull requests focused — one feature or fix per PR.

---

## Support

- Open a [GitHub Issue](https://github.com/<your-username>/StudentFeeCollection/issues) for bug reports or feature requests
- Check existing issues before opening a new one

---

## Maintainers

This project is maintained by its contributors. See the [commit history](https://github.com/<your-username>/StudentFeeCollection/commits/main) for the full list.

---

## License

This project is licensed under the **ISC License**.
