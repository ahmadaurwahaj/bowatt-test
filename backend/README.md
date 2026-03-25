# Insta Dev Backend

A backend for an Instagram-like app. You can upload posts with images and tags, get posts with scroll, fetch images, and get new posts in real time.

Built with NestJS, TypeORM, PostgreSQL, and Socket.IO.

## How to Set Up

### What You Need

- Node.js 20+
- PostgreSQL (or Docker)

### Option 1: Use Docker (Easy Way)

This starts both the app and the database:

```bash
docker compose up -d --build
```

The app runs at `http://localhost:3000`.

### Option 2: Run Without Docker

**1. Install packages:**

```bash
npm install
```

**2. Set up the database:**

Make a PostgreSQL database. Then create a `.env` file at the root:

```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=admin
DB_PASSWORD=admin
DB_NAME=insta_backend
```

Change the values to match your database.

**3. Run migrations (optional):**

This creates the tables in your database. You can skip this, the app runs migrations on startup.

```bash
npm run migration:run
```

**4. Start the app:**

For development (auto-restart on code change):

```bash
npm run start:dev
```

For production:

```bash
npm run build
npm run start:prod
```

The app runs at `http://localhost:3000`.

## Project Structure

```
src/
├── entities/              # Database models
│   ├── post.entity.ts     # Posts table (UUID id, title, created_at)
│   ├── post-image.entity.ts  # Images linked to posts
│   └── tag.entity.ts      # Tags (unique names)
├── uploads/               # Upload feature
│   ├── uploads.controller.ts  # POST /uploads endpoint
│   ├── uploads.service.ts     # Save post + files + tags
│   └── uploads.module.ts
├── posts/                 # Posts feature
│   ├── posts.controller.ts    # GET /posts and GET /posts/images/:filename
│   ├── posts.service.ts       # Read posts, serve images
│   ├── posts.gateway.ts       # WebSocket - send new posts live
│   └── posts.module.ts
├── migrations/            # Database migrations
├── data-source.ts         # TypeORM config for CLI
├── app.module.ts          # Main app module
└── main.ts                # App start
```

## Architecture and Design

### Database

Uses PostgreSQL with TypeORM. Four tables:

- **posts**: Each post has a UUID id, a title, and a created_at time.
- **post_images**: Stores image filenames. Each image belongs to one post. If you delete a post, its images are also deleted.
- **tags**: Tag names are unique. Many posts can share the same tag.
- **post_tags**: Links posts and tags (many-to-many).

We use **migrations** to change the database, not auto-sync. This is safer for production. Run `npm run migration:generate -- src/migrations/YourName` to make a new migration after you change an entity.

### File Storage

When you upload images, they are saved to the `uploads/` folder. Each file gets a UUID name so there are no name conflicts. The database only stores the filename, not the file itself.

### Pagination

The GET /posts endpoint uses **cursor-based pagination**. The cursor is the `created_at` date of the last post. This works well for infinite scroll, even if new posts are added while you scroll, you will not see the same post twice.

### Real-Time Updates

Uses **WebSocket** with Socket.IO. When someone makes a new post, all connected users get it right away through the `newPost` event. No need to reload or poll the server.

### Modules

The app is split into two main modules:

- **UploadsModule**: Handles creating posts (with images and tags).
- **PostsModule**: Handles reading posts, serving images, and the WebSocket.

The uploads module tells the posts module about new posts so it can send them to WebSocket users.

## Database Migrations

| Command | What It Does |
|---------|-------------|
| `npm run migration:generate -- src/migrations/YourName` | Makes a new migration from entity changes |
| `npm run migration:run` | Runs all new migrations |
| `npm run migration:revert` | Undoes the last migration |

## API Docs

See [API.md](./API.md) for all endpoints and how to use them.
