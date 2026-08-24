# Home Holiday Hunt

Two independent projects:

```
frontend/   Next.js 16 app (UI, marketing pages, and its own local-demo API routes)
backend/    Express + Sequelize (MySQL) API — the real database-backed backend, port 5000
```

## Quick start

**Backend** (Express + Sequelize CLI + MySQL, port 5000):

```bash
cd backend
npm install
cp .env.example .env      # set your MySQL credentials
npm run db:create
npm run db:migrate
npm run db:seed
npm run dev
```

**Frontend** (Next.js, port 3000):

```bash
cd frontend
npm install
npm run dev
```

See `backend/README.md` and `frontend/README.md` for full details on each project.
