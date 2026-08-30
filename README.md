# DevBlog — Full-Stack Blog Platform with Comments

A complete blogging platform built with **Node.js, Express, SQLite, and vanilla JavaScript**.
Users can register, log in, write/edit/delete posts, and comment on posts.

## Tech Stack

- **Backend:** Node.js + Express — RESTful API
- **Database:** SQLite (via `better-sqlite3`) — no separate DB server needed, stored as a single file
- **Auth:** JWT (JSON Web Tokens) + bcrypt password hashing
- **Frontend:** Plain HTML/CSS/JS (no build step, no framework) — served as static files by Express

## Features

- User registration & login with hashed passwords and JWT-based sessions
- Create, edit, and delete blog posts (only the author can edit/delete their own)
- Comment on any post; delete your own comments, or any comment on posts you authored
- Fully working REST API, cleanly separated from the frontend

## Project Structure

```
blog-platform/
├── server.js              # Express app entry point
├── db.js                  # SQLite connection + schema
├── middleware/
│   └── auth.js             # JWT verification middleware
├── routes/
│   ├── auth.js              # /api/auth  (register, login)
│   ├── posts.js              # /api/posts (CRUD)
│   └── comments.js           # /api/comments (create, list, delete)
├── public/                # Frontend (static files served by Express)
│   ├── index.html          # Post feed
│   ├── login.html
│   ├── register.html
│   ├── new-post.html
│   ├── edit-post.html
│   ├── post.html            # Single post + comments
│   ├── css/style.css
│   └── js/app.js             # Shared fetch/auth helpers
├── data/                  # SQLite database file lives here (auto-created)
├── .env                    # Environment variables (already filled in for local dev)
└── package.json
```

## How to Run in VS Code

1. **Open the folder** in VS Code (`File > Open Folder...` → select `blog-platform`).
2. **Open a terminal** in VS Code (`` Terminal > New Terminal ``, or `` Ctrl+` ``).
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Start the server:**
   ```bash
   npm start
   ```
   (Or `npm run dev` if you install `nodemon` and want auto-restart on file changes.)
5. You should see:
   ```
   🚀 Blog platform running at http://localhost:3000
   ```
6. Open your browser to **http://localhost:3000** (or `Ctrl/Cmd+Click` the link in the VS Code terminal).

That's it — no database setup required. SQLite creates `data/blog.db` automatically on first run.

## Using the App

1. Click **Sign Up** to create an account.
2. Click **New Post** to write your first blog post.
3. Open any post to read it and leave a comment.
4. You can only edit/delete posts and comments you own (post authors can also moderate comments on their own posts).

## REST API Reference

All endpoints are prefixed with `/api`.

| Method | Endpoint              | Auth required | Description                     |
|--------|------------------------|:---:|----------------------------------|
| POST   | `/auth/register`       |  No  | Create a new user account        |
| POST   | `/auth/login`          |  No  | Log in, returns a JWT            |
| GET    | `/posts`               |  No  | List all posts                   |
| GET    | `/posts/:id`           |  No  | Get a single post                |
| POST   | `/posts`               |  Yes | Create a post                    |
| PUT    | `/posts/:id`           |  Yes | Edit a post (author only)        |
| DELETE | `/posts/:id`           |  Yes | Delete a post (author only)      |
| GET    | `/comments/post/:postId` |  No  | List comments on a post        |
| POST   | `/comments/post/:postId` |  Yes | Add a comment to a post        |
| DELETE | `/comments/:id`        |  Yes | Delete a comment (comment or post author) |

Protected routes expect a header: `Authorization: Bearer <token>`

## Notes on Security (for learning purposes)

- Passwords are hashed with `bcryptjs` before storage — never stored in plain text.
- JWTs are signed with a secret from `.env` (`JWT_SECRET`) and expire after 7 days.
- **Before deploying anywhere public:** change `JWT_SECRET` in `.env` to a long random string, and consider adding rate limiting, input sanitization, and HTTPS.

## Possible Next Steps (to extend your learning)

- Add pagination to the post feed
- Add post categories/tags
- Add a "like" feature on posts or comments
- Add markdown rendering for post content
- Switch the frontend to React for more advanced state management
- Add image uploads for post cover photos
