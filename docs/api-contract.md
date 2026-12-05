# HerConnect REST API Contract (`/api/v1`)

- **Base URL:** `http://localhost:8080/api/v1`
- **Authentication:** `Authorization: Bearer <supabase_access_token>`
- **Content-Type:** `application/json` (except `POST /incidents/:id/attachments`, which uses `multipart/form-data`)

## Response Envelopes

### Success
```json
{
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1
  }
}
```

### Error
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request payload",
    "details": {}
  }
}
```

---

## Endpoints

### 1. Health & Profile
- `GET /api/v1/health` *(Public)* — Returns service status and database connectivity.
- `GET /api/v1/me` *(Auth)* — Returns (or provisions) the caller's `profiles` record.
- `PATCH /api/v1/me` *(Auth)* — Updates `anonymous_display_name` and `preferred_language` (`en` | `am`).

### 2. Support Services
- `GET /api/v1/support-services` *(Public)* — Query params: `category`, `city`, `language`, `verified_only`, `is_24_7`, `q`, `page`, `limit`.
- `GET /api/v1/support-services/:id` *(Public)* — Single organization details including `verification_status` and `last_verified_at`.

### 3. Safe Documentation *(Strictly Owner-Only)*
Enforces `user_id = caller_id` in Go services and repositories. Admins and moderators have zero access.
- `GET /api/v1/incidents` *(Auth)* — Chronological list (`order=desc|asc`).
- `POST /api/v1/incidents` *(Auth)* — Create private incident record.
- `GET /api/v1/incidents/:id` *(Auth)* — Get incident record + attachment metadata.
- `PATCH /api/v1/incidents/:id` *(Auth)* — Update owner's incident record.
- `DELETE /api/v1/incidents/:id` *(Auth)* — Delete incident record and attachments.
- `POST /api/v1/incidents/:id/attachments` *(Auth)* — Upload private attachment (max 10 MB, JPEG/PNG/WEBP/PDF).
- `GET /api/v1/incidents/:id/attachments/:attachmentId/download` *(Auth)* — Issue short-lived (60s) signed download URL.
- `DELETE /api/v1/incidents/:id/attachments/:attachmentId` *(Auth)* — Delete attachment.
- `GET /api/v1/incidents/export` *(Auth)* — Export owner summary (`?format=json|text`).

### 4. Community & Emotional Resources
- `GET /api/v1/community/posts` *(Public)* — List `visible` posts (`author_alias` only, never `author_id`).
- `POST /api/v1/community/posts` *(Auth)* — Create post using caller's `anonymous_display_name`.
- `DELETE /api/v1/community/posts/:id` *(Auth)* — Delete own post (or any post for `admin`/`moderator`).
- `POST /api/v1/community/posts/:id/report` *(Auth)* — Report post (`reason`, optional `details`).
- `GET /api/v1/emotional-resources` *(Public)* — List published grounding/coping resources (`resource_type`).

### 5. Opportunities
- `GET /api/v1/opportunities` *(Public)* — List active opportunities (`type`, `remote`, `q`, `page`, `limit`).
- `GET /api/v1/opportunities/:id` *(Public)* — Get opportunity details.

### 6. Admin & Moderation (`role IN ('admin', 'moderator')`)
- `POST /api/v1/admin/support-services` *(Admin/Mod)* — Create support organization listing.
- `PATCH /api/v1/admin/support-services/:id/verification` *(Admin/Mod)* — Set `verification_status` and stamp `last_verified_at`.
- `GET /api/v1/admin/reports` *(Admin/Mod)* — List community reports queue.
- `PATCH /api/v1/admin/reports/:id` *(Admin/Mod)* — Resolve report (`keep` | `hide` | `remove`).
- `POST /api/v1/admin/opportunities` *(Admin/Mod)* — Create opportunity.
- `PATCH /api/v1/admin/opportunities/:id` *(Admin/Mod)* — Update opportunity.
- `POST /api/v1/admin/emotional-resources` *(Admin/Mod)* — Create emotional resource.
