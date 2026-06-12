# Novel Threads — Complete Full-Stack Telugu Novel Publishing Platform

Welcome to **Novel Threads**, a premium, full-stack, production-ready publishing platform designed specifically for Telugu novelists to share their serialized stories, and readers to enjoy an immersive literary experience.

---

## 🚀 Key Features

### 📖 Reader & Visitor Experience
- **Immersive Custom Chapter Reader**: Interactive comfort settings (re-sizeable custom Telugu font sizes, toggle sans/serif typeface alignments, and dim dark/light background states).
- **Public Series Directory**: Search by titles, filter by category tags (Thriller, Mythology, Romance, Suspense, Social), and sort by popular views count or alphabetical order.
- **Durable Collections**: Logged-in profile section highlighting saved bookmarks, liked chapters count, and read progress records.
- **Public Discussion**: Moderated commenting flow on serialized episodes.

### ✍️ Writers/Admin Dashboard Panel
- **Real-Time Analytics Grid**: Track novel draft state distributions, chapter publication densities, registered membership totals, and comments moderation count.
- **Novel Series Editor**: Modify synopsis descriptions, categorizations, ongoing/completed statuses, and upload cover images directly (interfaced with Cloudinary / local fallback disk).
- **Infinite Chapter Layouts**: Unlimited-length Telugu text inputs, compound database unique validations on chapter indexes, and drag-and-drop order sorting.
- **Secure Moderation Dashboard**: Approve or delete commentary threads permanently, flag or issue account bans on misbehaving members with reasons, and wipe banned sessions instantly.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), React Router DOM (v6), Axios, Tailwind CSS, Lucide Icons, and Motion transitions.
- **Backend**: Node.js, Express, MongoDB (Mongoose schemas), JWT sessions, BCrypt, Multer, Helmet, and rate limiters.
- **Cloud Integrations**: Cloudinary (Image transformations), MongoDB Atlas (Clustered databases).

---

## 📁 System Architecture Directory

```text
/
├── server.ts                    # Node/Express Entry Point & Vite SSR middleware config
├── package.json                 # Core dependencies and esbuild bundling scripts
├── tsconfig.json                # TypeScript declarations
├── /src                         # Frontend React SPA
│   ├── main.tsx                 # Client entry bootstrap
│   ├── App.tsx                  # Global Routes mappings & Auth integrations
│   ├── index.css                # Tailwind directives & Telugu / Inter typography imports
│   ├── /context                 # Context Stores (Auth, Session storage sync, Toasts)
│   ├── /components              # Shared components (Header, Footer, Toast notifications)
│   ├── /pages                   # Core views split
│   │   ├── /public              # Home, Browse Catalog, Details, and comfortable Chapters Reader
│   │   └── /admin               # Analytics Dashboard, Novel details, Chapters forms, and Ban managers
│   └── /server                  # Backend REST API
│       ├── /config              # Database connectors (mongoose client instance)
│       ├── /controllers         # Auth, Novels CRUD, Chapters sequence, and Comments moderation
│       ├── /middleware          # Protected route guards, optional auth decoders, and rate limiters
│       ├── /models              # Schemas definitions (User, Novel, Chapter, Bookmark, Comment)
│       └── /routes              # Routes mountings
```

---

## ⚙️ Environment Configuration (`.env`)

Declare the following parameters in your custom root environment file:

```env
# 1. DATABASE CONFIGURATION
MONGODB_URI="mongodb+srv://sirisettyvenkatesh_db_user:VnceKIhwjQt0avyW@cluster0.t7ep25t.mongodb.net/novel_threads?retryWrites=true&w=majority"

# 2. SECURITY KEYS
JWT_SECRET="YOUR_SECURE_RANDOM_JWT_KEY_HERE"
JWT_EXPIRES_IN="7d"

# 3. ENVIRONMENT MODE
NODE_ENV="production"
PORT=3000

# 4. INITIAL WRITER ADMIN SEED
ADMIN_NAME="venkatesh"
ADMIN_EMAIL="sirisettyvenkatesh@gmail.com"
ADMIN_PASSWORD="VKRoyal18172"

# 5. CLOUDINARY CONFIG (Optional. If omitted, files fallback to local /public/uploads directory)
CLOUDINARY_CLOUD_NAME="YOUR_CLOUD_NAME"
CLOUDINARY_API_KEY="YOUR_API_KEY"
CLOUDINARY_API_SECRET="YOUR_API_SECRET"
```

---

## 🖥️ Local Setup & Launch Commands

### 1. Install Dependencies
```bash
npm install
```

### 2. Seed Admin Accounts
Seeding is handled automatically, but you can explicitly run this script to bootstrap the provided credentials:
```bash
npm run create-admin
```

### 3. Run in Development Mode
Vite is mounted inside Express dynamically to keep ports synchronized:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) using your browser.

### 4. Build for Production Bundles
Build compiles the frontend SPA assets and bundles `server.ts` into a self-contained CommonJS target using `esbuild`:
```bash
npm run build
```

### 5. Production Host Start
Starts Node directly from the built `dist/` directory:
```bash
npm run start
```

---

## 📡 REST API Summary

### Authentication Routes (`/api/auth/*`)
- `POST /register` — Reader registration.
- `POST /login` — Retrieve authorization JWT token.
- `GET /me` — Check current active member scope.

### Public Directory (`/api/novels/*`)
- `GET /` — Browse published novels catalog.
- `GET /:slug` — Inspect specific novel and chapter lists.
- `GET /:slug/chapters` — Ordered chapter listing.
- `GET /chapters/:chapterId` — Immersive chapter reader page (increments views count in 5 min intervals safeguarding views).
- `GET /chapters/:chapterId/navigation` — Dynamic prev/next sequence lookup.

### Reader Actions (`/api/*`)
- `POST /chapters/:chapterId/like` — Upvote chapter.
- `POST /bookmarks/:chapterId` — Create reading bookmark.
- `GET /bookmarks` — Retreive bookmarks shelf.
- `POST /chapters/:chapterId/comments` — Author discussion comment (saved as PENDING).

### Administrative Security Panels (`/api/admin/*`)
- `GET /dashboard` — View general dashboard analytics cards counts.
- `POST /novels` — Create novel profile (Multer uploads).
- `PUT /novels/:novelId` — Update novel cover and summaries.
- `DELETE /novels/:novelId` — Cascade wipes all chapters, likes, and commentaries.
- `POST /novels/:novelId/chapters` — Create new chapter.
- `PATCH /users/:userId/ban` — Stop access for misbehavior.
- `PATCH /comments/:commentId/approve` — Release pending comments.

---

## ☁️ Step-By-Step Hosting and Deployment Guide

### 1. Database Setup: MongoDB Atlas
1. Navigate to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and log in.
2. Under "Deploy database", select **M0 Shared Tier** (Free tier).
3. Under Security -> Network Access, click **Add IP Address** and input `0.0.0.0/0` (allowing serverless backend ingress).
4. Under Security -> Database Access, create a database user with username and password.
5. Head to Database -> Click **Connect** -> Click **Drivers** (Node.js version). Copy the connection string.
6. Replace `<password>` with your database user password and append `/novel_threads` to point directly to the app's database. Populate `MONGODB_URI`!

### 2. Assets Handling: Cloudinary Setup (Optional)
1. Sign up for a free cloud account at [Cloudinary](https://cloudinary.com/).
2. From the Console Dashboard, copy your **Cloud Name**, **API Key**, and **API Secret**.
3. Feed these values directly into your backend deployment environment configurations. In their absence, Multer will seamlessly fallback to local filesystem directories safe storage.

### 3. Backend Hosting: Render
1. Log in to [Render](https://render.com/).
2. Click **New +** -> **Web Service**.
3. Sync your GitHub repository containing the files stack.
4. Specify environment metrics:
   - **Runtime**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm run start`
5. Click **Advanced** and add all values from `.env.example` as Render Environment Variables.
6. Trigger the manual deploy. Copy your Render domain url.

### 4. Frontend SPA Hosting: Vercel
1. Access [Vercel](https://vercel.com/) and register.
2. Deploy a New Project, choosing your GitHub repository.
3. Under Environment Variables, input `VITE_API_URL` pointing directly to your live backend Render URL (e.g. `https://your-backend.onrender.com`).
4. Click Deploy. Vercel automatically maps client routes correctly!

---

## 🛡️ Troubleshooting & Verification Checklist

### Manual Quality Assurance Checklist
- [ ] **Reader Sign-up**: Register a sample user. Verify JWT cookies save.
- [ ] **Immersive Navigation**: Open a chapter reading layout. Check previous/next buttons. Toggle font sizes, dark canvas, serif layout typefaces.
- [ ] **Bookmarking Progression**: Toggle bookmarks. Check Profile page list update and Bookmarks page lists.
- [ ] **Admin Statistics**: Login as seed administrator `sirisettyvenkatesh@gmail.com`. Navigate to `/admin/dashboard`. Verify stats update correctly on new posts.
- [ ] **Bans Enforcement**: Issue a ban on a reader account from the users panel. Check if that reader gets booted immediately from reading flows.

---
*Maintained by the Novel Threads Project Authors. For custom local issues, clear NPM cache or clean build using `npm run build`.*
