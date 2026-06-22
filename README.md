# Airline Voucher Seat Assignment

A web app for assigning randomized seat vouchers to airline crew members. Supports ATR, Airbus 320, and Boeing 737 Max layouts.

## Stack

- **Backend:** Go, Gin, GORM, SQLite
- **Frontend:** React, TypeScript, Tailwind CSS, Vite

## Getting Started

### Backend

```bash
cd backend
go mod download
go run main.go
```

Runs on `http://localhost:8080`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`.

## Docker

```bash
docker-compose up --build
```

## API

**POST /api/check**
```json
{ "flightNumber": "GA102", "date": "12-07-2025" }
→ { "exists": false }
```

**POST /api/generate**
```json
{ "name": "Sarah", "id": "98123", "flightNumber": "GA102", "date": "12-07-2025", "aircraft": "Airbus 320" }
→ { "success": true, "seats": ["3B", "7C", "14D"] }
```
