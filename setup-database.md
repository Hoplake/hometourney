# Database Setup Guide

## Option 1: Supabase (Recommended - Free & Easy)

1. **Sign up at [supabase.com](https://supabase.com)**
2. **Create a new project**
3. **Go to Settings > Database**
4. **Copy the connection string** (it looks like: `postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres`)
5. **Create `server/.env` file** with your database URL:

```env
DATABASE_URL="your-supabase-connection-string-here"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

## Option 2: Local PostgreSQL Installation

### Windows Installation:
1. **Download PostgreSQL** from [postgresql.org](https://www.postgresql.org/download/windows/)
2. **Run the installer** and follow the setup wizard
3. **Remember your password** (you'll need it for the connection string)
4. **Create a database** named `uno_scorekeeping`
5. **Update your `server/.env`**:

```env
DATABASE_URL="postgresql://postgres:your-password@localhost:5432/uno_scorekeeping"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

## Option 3: Docker (Advanced)

If you want to install Docker Desktop:

1. **Install Docker Desktop** from [docker.com](https://www.docker.com/products/docker-desktop/)
2. **Run this command** to start PostgreSQL:

```bash
docker run --name postgres-uno -e POSTGRES_PASSWORD=password -e POSTGRES_DB=uno_scorekeeping -p 5432:5432 -d postgres:15
```

3. **Update your `server/.env`**:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/uno_scorekeeping"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

## After Setting Up Your Database:

1. **Create the `server/.env` file** with your chosen configuration
2. **Run the database setup**:
   ```bash
   npm run db:push
   ```
3. **Start the development servers**:
   ```bash
   npm run dev
   ```

## Quick Test

Once your database is set up, you can test the connection:

```bash
npm run db:studio
```

This will open Prisma Studio in your browser where you can view and manage your database.

## Need Help?

- **Supabase**: [docs.supabase.com](https://docs.supabase.com)
- **PostgreSQL**: [postgresql.org/docs](https://www.postgresql.org/docs/)
- **Docker**: [docs.docker.com](https://docs.docker.com/) 