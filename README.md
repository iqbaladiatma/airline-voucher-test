# Airline Voucher Seat Assignment

Web application for randomly assigning 3 unique seats to voucher winners per flight.

## Prerequisites

- [Go](https://go.dev/dl/) 1.21+
- [Node.js](https://nodejs.org/) 18+

## Running the Backend

```bash
cd backend
go mod download
go run main.go
```

Server starts at `http://localhost:8080`.

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

App opens at `http://localhost:5173`.

## API

### POST /api/check
Check if vouchers already exist for a flight.

```json
// Request
{ "flightNumber": "GA102", "date": "12-07-2025" }

// Response
{ "exists": false }
```

### POST /api/generate
Generate 3 random seats and persist the record.

```json
// Request
{ "name": "Sarah", "id": "98123", "flightNumber": "ID102", "date": "12-07-2025", "aircraft": "Airbus 320" }

// Response
{ "success": true, "seats": ["3B", "7C", "14D"] }
```

## Aircraft Seat Layout

| Aircraft      | Rows | Seats per Row |
|---------------|------|---------------|
| ATR           | 1–18 | A, C, D, F    |
| Airbus 320    | 1–32 | A–F           |
| Boeing 737 Max| 1–32 | A–F           |

## Docker (Optional)

```bash
docker-compose up --build
```
