# Qedami API Documentation v1.0.0

This document provides technical details for the Qedami backend API endpoints.

## Base URL
`http://localhost:5001/api/v1`

## Authentication
Currently, most endpoints are public. Future updates will include JWT-based authentication for user-specific features.

---

## 1. Health & System

### Health Check
**GET** `/health`

Verifies the operational status of the API and its dependencies.

**Request:**
```bash
curl -i http://localhost:5001/api/v1/health
```

**Response Schema:**
```json
{
  "success": true,
  "data": {
    "status": "operational",
    "database": "connected",
    "searchIndex": "active",
    "version": "1.0.0"
  },
  "meta": { "timestamp": "ISO-8601", "locationUsed": false }
}
```

---

## 2. Scout & Discovery

### Search Suggestions
**GET** `/scout/suggestions`

Populate home screen with trending and category-based prompts.

**Query Params:**
- `limit` (optional): Default 6

**Request:**
```bash
curl -i http://localhost:5001/api/v1/scout/suggestions
```

---

### Smart Search (Atlas Search)
**GET** `/scout/search`

Primary discovery using Atlas Search for fuzzy matching.

**Query Params:**
- `q` (required): Search text (min 2 chars)
- `lat`, `lng` (optional): User coordinates
- `category` (optional): Filter by category ID
- `limit` (optional): Default 20

**Request:**
```bash
curl -i "http://localhost:5001/api/v1/scout/search?q=birth"
```

---

### Office Detail
**GET** `/scout/offices/:officeId`

Detailed profile of a specific government body.

**Request:**
```bash
curl -i http://localhost:5001/api/v1/scout/offices/65b3a...
```

---

### Document Checklist
**GET** `/scout/checklist`

Preparation guide merging base requirements with office-specific variations.

**Query Params:**
- `officeId` (required)
- `serviceId` (required)
- `lang` (optional): "en" or "am"

**Request:**
```bash
curl -i "http://localhost:5001/api/v1/scout/checklist?officeId=ID&serviceId=ID"
```

---

## 3. Services

### Service Locations
**GET** `/services/:serviceId/offices`

Reverse lookup for offices offering a specific service.

**Request:**
```bash
curl -i http://localhost:5001/api/v1/services/srv_001/offices
```

---

## Error Handling

Standard error response format:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Description",
    "field": "Optional field"
  },
  "meta": { "timestamp": "ISO-8601" }
}
```
Common codes: `NOT_FOUND`, `INVALID_INPUT`, `INTERNAL_SERVER_ERROR`.
