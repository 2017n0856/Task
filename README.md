## GetEmpStatus Service

Backend implementation of the GetEmpStatus assessment using Node.js, Express, and SQLite. The service retrieves employee details, processes salary adjustments, and returns a status indicator.

### Tech Stack

- Node.js (Express 5)
- SQLite via Knex
- In-memory caching layer

### Project Layout

- `src/config` runtime configuration
- `src/controllers` HTTP controllers
- `src/services` business orchestration (`ProcessStatus`)
- `src/data` database access and scripts
- `src/models` entities (`EmpInfo`)
- `src/utils` validation, caching, retry, logging helpers
- `db/init.sql` schema and seed data
- `postman/` Postman collection

### Setup

1. Install Node.js 18+.
2. Install dependencies: `npm install`.
3. Configure environment variables (directly or via PowerShell):
   - `PORT` (default `3000`)
   - `API_TOKEN` (default `local-dev-token`)
   - `DATABASE_PATH` (default `./data/emp.db`)
   - `CACHE_TTL_MS` cache lifetime in ms (default `300000`)
   - `DB_MAX_RETRIES` total DB attempts (default `3`)
   - `DB_RETRY_DELAY_MS` base delay between retries in ms (default `200`)
4. Start the API: `npm start`.

The first run creates `data/emp.db` by executing `db/init.sql`. Remove the file to reapply the seed script.

### API

- **Endpoint**: `POST /api/GetEmpStatus`
- **Headers**: `x-api-token: <API_TOKEN>`
- **Request body**:

  ```json
  {
    "NationalNumber": "NAT1001"
  }
  ```

- **Success (200)**:

  ```json
  {
    "user": {
      "id": 8,
      "username": "ahalaseh",
      "nationalNumber": "NAT1008",
      "email": "ahalaseh@example.com",
      "phone": "0798888888",
      "isActive": true
    },
    "salaries": [
      {
        "year": 2025,
        "month": 12,
        "originalSalary": 2400,
        "adjustedSalary": 2640
      },
      {
        "year": 2025,
        "month": 1,
        "originalSalary": 2500,
        "adjustedSalary": 2500
      }
    ],
    "metrics": {
      "records": 6,
      "totalBeforeTax": 15040,
      "totalAdjusted": 13987.2,
      "averageAdjusted": 2331.2,
      "highestAdjusted": 2800,
      "taxApplied": true,
      "taxRate": 0.07
    },
    "status": "GREEN",
    "lastUpdated": "2025-11-18T13:58:32.777Z"
  }
  ```

  Response includes user details, adjusted salaries, metrics (sum, average, highest, flags for tax), status colour, and UTC `lastUpdated`. Additional salary records are omitted here for brevity.
- **Error responses**:
  - `401`: `{"error":"Unauthorized"}`
  - `404`: `{"error":"Invalid National Number"}`
  - `406`: `{"error":"User is not Active"}`
  - `422`: `{"error":"INSUFFICIENT_DATA"}`
  - `400`: validation errors

### Business Rules

- December salaries include +10% bonus.
- June–August salaries include -5% deduction.
- Totals above 10,000 apply a 7% tax before computing averages.
- Status thresholds: `>2000 → GREEN`, `=2000 → ORANGE`, `<2000 → RED`.

### Bonus Features

- **Cache Handler**: in-memory cache with configurable TTL to avoid repeated queries.
- **Logger**: inserts entries into the `Logs` table; failures are swallowed to keep the API responsive.
- **Retry Mechanism**: DB calls wrap with up to `DB_MAX_RETRIES` attempts and exponential-ish backoff.
- **API Token**: `tokenAuth` middleware validates the token before processing.

### Testing

- Import `postman/GetEmpStatus.postman_collection.json` and update `api_token`.
- Manual checks (PowerShell example):

  ```powershell
  Invoke-RestMethod -Method Post `
    -Uri http://localhost:3000/api/GetEmpStatus `
    -Headers @{ "x-api-token" = "local-dev-token" } `
    -Body '{"NationalNumber":"NAT1008"}' `
    -ContentType 'application/json'
  ```

- Reset database if needed: `Remove-Item data\\emp.db` and restart the service.
