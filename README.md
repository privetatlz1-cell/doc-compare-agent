# Doc Compare Agent

Doc Compare Agent is an open-source assistant for construction and engineering teams. Upload the approved project documentation and the latest working package to generate a structured comparison highlighting scope deviations, volume deltas, and material substitutions. The application works fully offline using deterministic parsing and a rule-based diff tailored for construction schedules.

## Features

- Upload PDF or DOCX files for both baseline and working documentation
- Automated text extraction with `pdf-parse` and `mammoth`
- Offline rule-based comparison (added / removed / modified / unchanged)
- Token-based fuzzy matching optimised for Russian work descriptions
- Summary dashboard with change statistics and raw highlights
- Export comparative results to Excel and PDF
- Dockerised frontend (React + Vite + Tailwind) and backend (Node.js + Express)

## Project Structure

```
doc-compare-agent/
├── backend/                # Express API
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── services/
│   ├── uploads/
│   ├── Dockerfile
│   └── package.json
├── frontend/               # React + Vite UI
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── utils/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Node.js 20+ (for local development without Docker)
- Docker 24+ and Docker Compose 2+ (for containerised deployment)

## Quick Start

```bash
docker-compose up --build
```

- Frontend: <http://localhost:4173>
- Backend API: <http://localhost:5001>

To stop the stack:

```bash
docker-compose down
```

## Environment Configuration
Create a `.env` file at the project root or export variables before starting services.

```
CORS_ORIGIN=http://localhost:4173
PORT=5001
VITE_API_URL=http://localhost:5001/api
```

> All comparison logic now runs locally. No external AI services or models are required.

### Document requirements
- Source files should contain tabular sections with the following columns (case insensitive, Russian or English):
  - `Наименование работ` / `Work Name`
  - `Ед. изм.` / `Unit`
  - `Кол-во` / `Quantity`
- Multi-line rows are supported. The parser aggregates contiguous lines until a numeric value is detected.
- Numeric values can use commas or dots as decimal separators (e.g. `1,09` or `1.09`). The diff treats both forms equivalently.
- For best results, export PDFs directly from the authoring tool (Word/Excel) rather than scans.

## Running Locally (without Docker)

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit <http://localhost:5173> (local dev) or <http://localhost:4173> (Docker). Docker builds bake `VITE_API_URL` as `http://localhost:5001/api` so the browser calls the host-exposed backend, while inter-container traffic rides the shared Docker network.

## API Endpoints

- `POST /api/compare` — multipart upload (`projectDoc`, `workingDoc`); returns comparison summary
- `GET /api/result/:id` — retrieve stored comparison metadata for the current session

Responses include a `comparativeTable` array with fields:

| Field | Description |
| --- | --- |
| `projectWork` / `workingWork` | Description of the work item |
| `projectUnit` / `workingUnit` | Unit of measurement (e.g. `шт`, `м2`) |
| `projectQuantity` / `workingQuantity` | Quantity string (original formatting preserved) |
| `similarity` | Token match score between 0 and 1 (only for matched rows) |
| `status` | `added`, `removed`, `modified`, or `unchanged` |

## Frontend Capabilities

- Drag-and-drop dual uploader with immediate rule-based comparison feedback
- Minimalist dashboard styled with Tailwind CSS
- Change legend with color-coded statuses and match scores
- Excel (XLSX) and PDF exports powered by `xlsx` and `jspdf`

## Backend Highlights

- Express server with CORS, Helmet, logging, and structured error handling
- `multer`-based upload pipeline with file-type and size validation (uploads are bind-mounted to `backend/uploads` for easier inspection during development)
- Deterministic diff engine (`diff-generator.js`) with fuzzy token matching for Russian work descriptions
- Document parsing via `pdf-parse` and `mammoth`, including unit and quantity normalisation
- In-memory store for recently generated reports (swap to PostgreSQL or Redis when persistence is required)

## Testing & Linting

- Backend: `npm run lint`
- Frontend: `npm run lint`

## Roadmap Ideas

- Persist comparison history in PostgreSQL
- Add authentication and access control
- Support CAD/Excel inputs alongside documents
- Generate change orders and approval packages automatically

## License

Distributed under the MIT License. See `LICENSE` for details.

