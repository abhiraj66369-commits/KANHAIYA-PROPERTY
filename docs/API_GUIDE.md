# API Guide

Base URL: `/api/v1`. Every response uses the envelope: `{ success, message, data, errors, timestamp, requestId }`.

## Auth (`/auth`) — public unless noted
| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/register` | — | Creates user, sends OTP (logged to console in dev) |
| POST | `/verify-otp` | — | Verifies email OTP |
| POST | `/login` | — | Returns access token + sets httpOnly refresh cookie |
| POST | `/refresh` | cookie | Rotates refresh token |
| POST | `/logout` | cookie | Clears session |
| GET | `/me` | required | Current user from access token |

## Rate Calculator (`/rate-calculator`) — public
| Method | Path | Notes |
|---|---|---|
| POST | `/` | Server-computed stamp duty/registration fee |
| GET | `/locations` | District→Tehsil→Village tree |

## Land Records (`/land-records`) — optional auth
| Method | Path | Notes |
|---|---|---|
| POST | `/search` | Mock adapter, logs every search |

## Properties / Applications — auth required
| Method | Path | Notes |
|---|---|---|
| POST | `/properties` | Registers property + creates first Application |
| GET | `/properties` | Current user's properties |
| GET | `/applications` | Current user's applications |
| GET | `/applications/:id` | Owner or staff role only |

## Documents (`/documents`) — auth required
| Method | Path | Notes |
|---|---|---|
| POST | `/` | Multipart upload, 5MB limit |
| GET | `/property/:propertyId` | List for a property |
| GET | `/admin/queue` | Permission: `document:verify` |
| POST | `/admin/:id/verify` | Permission: `document:verify` |
| POST | `/admin/:id/reject` | Permission: `document:verify`, requires `reason` |

## Dashboard (`/dashboard`)
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/me` | required | Recent applications, property count, notifications |
| GET | `/portal-stats` | public | Homepage/dashboard KPI cards |

## Admin (`/admin`) — all require auth + specific permission
| Method | Path | Permission |
|---|---|---|
| GET | `/dashboard` | `property:view` |
| GET | `/users` | `user:manage` |
| PATCH | `/users/:id/status` | `user:manage` |
| GET | `/properties` | `property:view` |
| POST | `/properties/:id/approve` | `property:approve` |
| POST | `/properties/:id/reject` | `property:reject` |
| GET | `/documents` | `document:verify` |
| GET | `/audit-logs` | `audit:view` |
| GET | `/ai-chat-logs` | `audit:view` |
| GET | `/land-record-logs` | `audit:view` |

## Payments / Appointments / Certificates — auth required
| Method | Path | Notes |
|---|---|---|
| POST | `/payments/initiate` | Server recomputes fee from the property, not client input |
| POST | `/payments/confirm` | Mock provider confirmation |
| GET | `/payments` | Current user's payments |
| POST | `/appointments` | Books with a generated token number |
| GET | `/appointments` | Current user's appointments |
| POST | `/appointments/:id/cancel` | — |
| POST | `/certificates/generate` | Gated: Approved status + successful payment |
| GET | `/certificates` | Current user's certificates |

## Notifications (`/notifications`) — auth required
| Method | Path |
|---|---|
| GET | `/` |
| POST | `/:id/read` |
| POST | `/read-all` |

## AI Assistant (`/ai`) — optional auth
| Method | Path | Notes |
|---|---|---|
| POST | `/chat` | `{ sessionId, message, language }` — knowledge-base only, see `docs/ARCHITECTURE.md` |
| GET | `/chat/:sessionId` | Session history |

## Blog (`/blog`)
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/` | public | Published posts only |
| GET | `/:slug` | public | Increments view count |
| POST | `/` | `blog:manage` | Admin create |
