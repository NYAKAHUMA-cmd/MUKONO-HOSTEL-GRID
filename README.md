# Mukono Hostel Grid

A local Next.js 15 application built with TypeScript, Tailwind CSS, and a small admin portal for hostel listing management.

## 🚀 What works today

- **Home page** at `/home`
  - Sticky header with desktop and mobile navigation
  - `Find a Room` anchor scrolls to the listings section
  - Room listings section renders inside React `Suspense`
  - Responsive hero and how-it-works sections
- **Admin login page** at `/admin/login`
  - Two role buttons: `Hostel Admin` and `Super Admin`
  - Clicking a role updates the selected state and demo credentials panel
  - Validates username and password before allowing sign in
  - Uses `localStorage` for simple authenticated state
- **Dashboard page** at `/admin/dashboard`
  - Requires admin sign-in to access
  - Shows a dashboard layout with tabs and quick actions
  - Includes `Overview`, `Edit Listing`, `Photos`, `Interest Requests`, and `Subscription`
  - `Sign out` button returns the user to `/admin/login`

> Note: both admin roles currently navigate to the same dashboard experience.

## 🎯 Current admin login behavior

### Super Admin
- Select `Super Admin`
- Use the demo credentials:
  - Username: `superadmin`
  - Password: `admin123`
- On successful login, the app redirects to `/admin/dashboard`

### Hostel Admin
- Select `Hostel Admin`
- Any username and password will sign in
- On successful login, the app redirects to `/admin/dashboard`

## 🧪 Local development

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open the app at:
```bash
http://localhost:4028/home
```

## � Firebase credentials

Create a local environment file from the example and add your Firebase service credentials:

```bash
cp .env.example .env.local
```

Then fill in the Firebase values from your Firebase project and service account.

- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

If you prefer a service account JSON file, set `GOOGLE_APPLICATION_CREDENTIALS=./service-account.json` in `.env.local`.

Once configured, the admin API routes will persist hostel data to Firestore instead of using the local fallback.

## �📁 Project structure

```
public/                  # Static images and assets
src/app/                 # App router pages and page-specific components
src/app/home/            # Home page and home-specific UI sections
src/app/admin/login/     # Admin login page
src/app/admin/dashboard/ # Admin dashboard page
src/components/          # Shared UI components and helpers
src/lib/                 # Application utilities (admin auth, etc.)
src/styles/              # Tailwind and global styles
```

## 🔧 Key implementation details

- `src/app/layout.tsx` sets metadata and loads global styles
- `src/app/home/page.tsx` renders the home page with desktop/mobile header, hero, listings, and how-it-works sections
- `src/app/admin/login/page.tsx` manages login state, role selection, and redirection to the dashboard
- `src/app/admin/dashboard/page.tsx` renders a protected dashboard UI with tabs, mock listing data, mock interest requests, and photo management actions
- `src/lib/adminAuth.ts` stores admin authentication state using `localStorage`
- `src/components/AdminGuard.tsx` protects `/admin/dashboard` from unauthenticated access

## 📦 Scripts

- `npm run dev` — start development server on port `4028`
- `npm run build` — build production output
- `npm run start` — start the Next.js server
- `npm run serve` — same as `npm run start`
- `npm run lint` — run ESLint checks
- `npm run lint:fix` — auto-fix lint issues
- `npm run format` — format source files with Prettier
- `npm run type-check` — run TypeScript type checking

## 📝 Notes

- This app is built using **Next.js 15.1.11**, **React 19.0.3**, and **Tailwind CSS 3.4.6**
- The admin dashboard uses mock data for listing details, interest requests, and photos
- The current login flow is client-only; there is no backend authentication service wired in yet

## 📚 Learn more

For more on Next.js and the app router, see:
- [Next.js Documentation](https://nextjs.org/docs)
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
