# insta-dev-frontend

Frontend for InstaClone app. You can browse posts, filter by tags, and upload your own with images.

Built with React, TypeScript, and Vite.

## Getting started

You need Node.js 18+ and the backend running.

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Set `VITE_API_URL` and `VITE_SOCKET_URL` to wherever your backend is running. See the backend repo for the correct port.

3. Start the dev server:

```bash
npm run dev
```

App runs at `http://localhost:5173`.

## Commands

```bash
npm run dev      # start dev server
npm run build    # build for production
npm run preview  # preview the production build
npm run lint     # lint the code
```

## Testing

Tests are written with Vitest and React Testing Library.

```bash
npm run test        # run all tests once
npm run test:watch  # run in watch mode
```

82 tests across 7 files covering API functions, form validation, components, and page integration (including socket.io events).

## Pages

- `/` - feed with infinite scroll, tag filtering, and live updates via Socket.IO
- `/uploads` - form to create a new post with image upload and cropping
