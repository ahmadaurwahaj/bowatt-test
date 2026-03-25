# API Docs

Base URL: `http://localhost:3000`

---

## Upload a Post

Make a new post with images and tags.

**URL:** `POST /uploads`

**Content-Type:** `multipart/form-data`

**Fields:**

| Name   | Type   | Required | Info                                      |
|--------|--------|----------|-------------------------------------------|
| title  | string | Yes      | Post title, max 255 chars                 |
| tags   | string | No       | Tag names split by comma: `"cat,dog,fun"` |
| images | file   | Yes      | 1 to 10 image files                       |

**Good Response (201):**

```json
{
  "id": "b3d7c1e0-4a5f-4b8e-9c2d-1a3f5e7d9b0c",
  "title": "My photo",
  "created_at": "2026-03-24T10:30:00.000Z",
  "images": [
    {
      "id": 1,
      "image_filename": "a1b2c3d4-e5f6-7890-abcd-ef1234567890.jpg"
    }
  ],
  "tags": [
    {
      "id": 1,
      "name": "cat"
    }
  ]
}
```

**Bad Response (400):**

```json
{
  "statusCode": 400,
  "message": "title is required"
}
```

---

## Get Posts (With Scroll)

Get a list of posts, newest first. Use `cursor` to load more.

**URL:** `GET /posts`

**Query Params:**

| Name   | Type   | Required | Default | Info                                          |
|--------|--------|----------|---------|-----------------------------------------------|
| limit  | number | No       | 10      | How many posts to get. Max 100                |
| cursor | string | No       | -       | Date string from last response's `nextCursor` |
| tags   | string | No       | -       | Tag names split by comma: `"cat,dog"`. Not case sensitive |

**How to use:**

1. First call: `GET /posts?limit=10`
2. Next page: `GET /posts?limit=10&cursor=<nextCursor>`
3. No more posts when `nextCursor` is `null`
4. Filter by tags: `GET /posts?tags=cat,dog`
5. Tags with scroll: `GET /posts?tags=cat&limit=10&cursor=<nextCursor>`

**Good Response (200):**

```json
{
  "data": [
    {
      "id": "b3d7c1e0-4a5f-4b8e-9c2d-1a3f5e7d9b0c",
      "title": "My photo",
      "created_at": "2026-03-24T10:30:00.000Z",
      "images": [
        {
          "id": 1,
          "image_filename": "a1b2c3d4-e5f6-7890-abcd-ef1234567890.jpg"
        }
      ],
      "tags": [
        {
          "id": 1,
          "name": "cat"
        }
      ]
    }
  ],
  "nextCursor": "2026-03-24T09:15:00.000Z"
}
```

When no more posts:

```json
{
  "data": [],
  "nextCursor": null
}
```

---

## Get Image File

Get the real image file by its filename.

**URL:** `GET /posts/images/:filename`

**Params:**

| Name     | Type   | Required | Info                                  |
|----------|--------|----------|---------------------------------------|
| filename | string | Yes      | The `image_filename` from post data   |

**Example:** `GET /posts/images/a1b2c3d4-e5f6-7890-abcd-ef1234567890.jpg`

**Good Response (200):** The image file (binary).

**Bad Response (404):**

```json
{
  "statusCode": 404,
  "message": "Image not found"
}
```

---

## WebSocket - New Posts (Live)

Get new posts in real time, no need to reload.

**How to connect:**

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');
```

**Events:**

| Event   | From   | Info                              |
|---------|--------|-----------------------------------|
| newPost | Server | Sent when someone makes a new post |

**Listen for new posts:**

```javascript
socket.on('newPost', (post) => {
  // post has: id, title, created_at, images, tags
  console.log('New post:', post);
});
```

**Post data shape:**

```json
{
  "id": "b3d7c1e0-4a5f-4b8e-9c2d-1a3f5e7d9b0c",
  "title": "My photo",
  "created_at": "2026-03-24T10:30:00.000Z",
  "images": [
    {
      "id": 1,
      "image_filename": "a1b2c3d4-e5f6-7890-abcd-ef1234567890.jpg"
    }
  ],
  "tags": [
    {
      "id": 1,
      "name": "cat"
    }
  ]
}
```
