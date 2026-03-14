# PrimeCell Mobile App

React Native mobile application built with Expo and expo-router for PrimeCell - an AI-powered nutrition and body transformation platform.

## Tech Stack

- **Framework**: React Native + Expo (~51.0.0)
- **Routing**: expo-router (file-based routing)
- **State Management**: @tanstack/react-query
- **Type Safety**: TypeScript + Zod (via @primecell/shared-schemas)
- **Storage**: expo-secure-store (auth tokens) + AsyncStorage (app data)

## Project Structure

```
app/
├── _layout.tsx           # Root layout with QueryClient provider
├── index.tsx             # Entry point (auth check)
├── (auth)/              # Authentication screens
│   ├── login.tsx
│   └── register.tsx
├── (tabs)/              # Main app tabs
│   ├── dashboard.tsx
│   ├── nutrition.tsx
│   ├── training.tsx
│   ├── checkin.tsx
│   └── profile.tsx
└── onboarding/          # 7-step onboarding flow
    └── index.tsx

lib/
└── api/
    └── client.ts        # API client with auth handling

assets/                  # Images, icons, fonts
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

3. Update the API URL in `.env`:
```
EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

4. Start the development server:
```bash
npm run dev
```

## Available Scripts

- `npm start` - Start Expo dev server
- `npm run dev` - Start with dev client
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm run web` - Run on web
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Features

### Authentication
- Email/password login and registration
- Secure token storage with expo-secure-store
- Auto-redirect based on auth state

### Onboarding
- 7-step questionnaire (placeholder)
- Persists completion state
- One-time flow for new users

### Main App
- **Dashboard**: Overview of progress and action items
- **Nutrition**: View meal plan and nutrition guidelines
- **Training**: Access training program and log workouts
- **Check-In**: Weekly check-in flow (5 steps)
- **Profile**: Account settings and app preferences

## Environment Variables

- `EXPO_PUBLIC_API_URL` - Backend API URL
- `EXPO_PUBLIC_ENV` - Environment (development, staging, production)

## Monorepo Integration

This app is part of a Turborepo monorepo and uses the shared `@primecell/shared-schemas` package for type-safe data validation.

Metro is configured to resolve packages from the monorepo workspace.

## Next Steps

- Implement full onboarding flow (Phase 5)
- Build check-in screens with Zod validation (Phase 5)
- Add React Query hooks for API calls (Phase 2)
- Integrate AI explanation layer (Phase 4)
- Add push notifications (Phase 6)
