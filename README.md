#  Project Management System

A full-stack project management application 

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn
- Docker & Docker Compose (for PostgreSQL setup)

### 1. Clone & Setup
```bash
git clone https://github.com/itsAakanksha/Multi---Tenant-Application-.git

```

### 2. Database Setup (PostgreSQL with Docker)
```bash
cd backend

# Start PostgreSQL database
docker-compose up -d

# Wait for database to be ready, then setup Django
pip install -r requirements.txt

# Configure database connection (create .env file)
# See Environment Variables section below

# Setup database
python manage.py migrate

# Run development server
python manage.py runserver
```
- **PostgreSQL**: `localhost:5432`
- **pgAdmin**: `localhost:5050` (admin@admin.com / admin123)
- **Backend API**: `http://localhost:8000`
- **GraphQL endpoint**: `http://localhost:8000/graphql/`

### 3. Frontend Setup (React + TypeScript)
```bash
cd ../frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
Frontend runs at: `http://localhost:5173`

## Project Structure

```
assignment/
├── backend/                 # Django GraphQL API
│   ├── apps/               # Django apps
│   │   ├── organizations/  # Organization management
│   │   ├── projects/       # Project management
│   │   ├── tasks/          # Task management
│   │   └── comments/       # Comment system
│   ├── config/             # Django settings
│   └── manage.py
├── frontend/               # React TypeScript app
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── graphql/        # GraphQL queries
│   │   └── types/          # TypeScript types
│   └── package.json
└── README.md
```

## 🔧 Environment Variables

### Backend (.env)
```env
DEBUG=True
SECRET_KEY=your-secret-key-here

# PostgreSQL Database (when using Docker Compose)
DATABASE_URL=postgresql://aakanksha:aakanksha_pass123@localhost:5432/project_management

# Or individual database settings
DB_NAME=project_management
DB_USER=aakanksha
DB_PASSWORD=aakanksha_pass123
DB_HOST=localhost
DB_PORT=5432

# For SQLite (alternative to PostgreSQL)
# DATABASE_URL=sqlite:///db.sqlite3
```

### Frontend (.env)
```env
VITE_GRAPHQL_URL=http://localhost:8000/graphql/
```

## 📊 Features

- **Organizations**: Create and manage organizations
- **Projects**: Project lifecycle management
- **Tasks**: Task creation, assignment, and tracking
- **Comments**: Collaborative commenting system
- **Dashboard**: Overview and analytics
