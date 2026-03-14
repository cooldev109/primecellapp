# API Integration Documentation

## Extracted API Endpoints

### Authentication Endpoints

#### 1. POST `/auth/register`
**Description:** Register a new user account

**Request Body:**
```typescript
{
  name: string;
  email: string;
  password: string;
}
```

**Response:**
```typescript
{
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
  }
}
```

**Frontend Storage:**
- `authToken` → SecureStore
- Navigate to `/onboarding`

---

#### 2. POST `/auth/login`
**Description:** Login with email and password

**Request Body:**
```typescript
{
  email: string;
  password: string;
}
```

**Response:**
```typescript
{
  token: string;
  onboardingComplete: boolean;
  user: {
    id: string;
    name: string;
    email: string;
  }
}
```

**Frontend Storage:**
- `authToken` → SecureStore
- `onboardingComplete` → SecureStore (if true)
- Navigate to `/(tabs)` if onboarded, else `/onboarding`

---

#### 3. POST `/auth/logout`
**Description:** Logout user (logs event, prepares for token blacklisting)

**Request:** No body required (uses Bearer token)

**Response:**
```typescript
{
  message: string;
  success: boolean;
}
```

**Frontend Actions:**
- Call API endpoint (graceful failure handling)
- Delete `authToken` from SecureStore
- Delete `onboardingComplete` from SecureStore
- Navigate to login screen

---

## API Client Configuration

**Base URL:** `process.env.EXPO_PUBLIC_API_URL` (default: `http://localhost:3010/api`)

**Authentication:** Bearer token in Authorization header

**Client Methods:**
- `get<T>(endpoint, options?)`
- `post<T>(endpoint, data?, options?)`
- `put<T>(endpoint, data?, options?)`
- `patch<T>(endpoint, data?, options?)`
- `delete<T>(endpoint, options?)`

**Options:**
```typescript
{
  requiresAuth?: boolean; // Default: true
  headers?: HeadersInit;
  // ...standard fetch options
}
```

---

## Authentication Flow

### Registration Flow
1. User fills registration form (name, email, password, confirmPassword)
2. Validate: all fields filled, passwords match, password ≥ 8 characters
3. POST `/auth/register`
4. Store token in SecureStore
5. Navigate to `/onboarding`

### Login Flow
1. User fills login form (email, password)
2. Validate: all fields filled
3. POST `/auth/login`
4. Store token in SecureStore
5. If `onboardingComplete === true`:
   - Store flag in SecureStore
   - Navigate to `/(tabs)` (dashboard)
6. Else:
   - Navigate to `/onboarding`

### Logout Flow
1. Call POST `/auth/logout` (graceful failure handling)
2. Delete `authToken` from SecureStore
3. Delete `onboardingComplete` from SecureStore
4. Navigate to login screen

### Protected Route Check
1. Check `authToken` exists in SecureStore
2. If no token → redirect to login
3. If token exists → allow access

---

## SecureStore Keys

| Key | Type | Purpose |
|-----|------|---------|
| `authToken` | string | JWT authentication token |
| `onboardingComplete` | string | Flag indicating user completed onboarding |

---

## Future API Endpoints (From Roadmap)

These endpoints will need to be integrated in Phase 2+:

### User Profile
- `GET /me` - Get current user profile
- `POST /onboarding` - Submit onboarding data

### Check-ins & Plans
- `POST /checkins` - Submit weekly check-in
- `POST /engine/run` - Generate new plan
- `GET /plans/active` - Get active plan
- `GET /plans/:id` - Get specific plan
- `GET /decisions/:id` - Get decision record

### Content
- `GET /training-programs` - List training programs
- `GET /meal-templates` - List meal templates

### AI Explanations
- `POST /ai/explain/:decisionId` - Generate AI explanation
- `GET /ai/explain/:decisionId` - Get cached explanation

---

## Error Handling

All API calls should:
1. Show user-friendly error messages (Alert.alert)
2. Log errors to console
3. Handle loading states (disable buttons during requests)
4. Gracefully handle network failures
5. Clear loading state in finally blocks

**Example:**
```typescript
try {
  setLoading(true);
  const response = await apiClient.post('/auth/login', { email, password });
  // Handle success
} catch (error) {
  Alert.alert('Error', error.message || 'Something went wrong');
  console.error('Login error:', error);
} finally {
  setLoading(false);
}
```
