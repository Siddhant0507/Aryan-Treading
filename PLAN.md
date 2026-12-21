Desing link - https://claude.ai/artifact/61cZmCciiqHBdBAF9vEANd#page-dcb81aee8d83

# Aryan Treadings Progress Tracker: Build Plan

**Source design:** [Aryan Treadings progress tracker screens](https://claude.ai/artifact/61cZmCciiqHBdBAF9vEANd) (16 artboards)
**Plan date:** 20 December 2026

---

## 1. What we are building

A progress tracker for **Aryan Treadings**, a steel fabrication company that builds structures and does metro works. It lets the company:

- plan projects as ordered **stages** and **tasks**
- assign tasks to employees and follow them on a **Kanban board**
- have employees **log daily work** with hours, progress, notes and photos, and report when they are blocked
- show the admin a live **dashboard** of progress, overdue work and team hours

### Decisions made

| Topic | Decision |
|---|---|
| Devices | **Admin and employee both use the app on mobile and desktop.** Every screen must be fully responsive |
| Customer updates (status link, WhatsApp/email sharing) | **Deferred.** We may build it later or drop it. It is not in the first version. The data model leaves room for it (see section 7) |
| Hosting | **Vercel + Supabase** |
| Language | **English only** for now. Strings are kept in one place so another language can be added later |

---

## 2. Users and roles

| Role | Who | Access |
|---|---|---|
| **Admin** | Owner or manager (for example, Naru) | Everything: projects, tasks, employees, all work logs, dashboard, settings |
| **Employee** | Shop floor, QC, paint shop, site, office staff | Their own tasks, board, task detail, logging work, history, profile. They can see project names but cannot manage projects or other people |

There is one sign-in page (email or phone + password). After sign-in the user goes to the admin or employee area according to their role.

---

## 3. Screens (from the design)

The design draws admin screens at desktop size and employee screens at phone size. **In the build, every screen works at both sizes.**

### Shared
| Screen | Notes |
|---|---|
| **Sign in** | Email or phone + password, "Forgot password?", "Keep me signed in". Sends the user to their area by role |

### Admin
| Screen | Main contents |
|---|---|
| **Dashboard** | Greeting and date. Stat cards: active projects, open tasks (due this week), overdue tasks, hours logged this week. Project progress cards. Overdue and blocked list. Today's work logs. Team-this-week table. Quick actions: Add employee, New project |
| **Task board** | Columns To do / In progress / Done, moved by drag-and-drop. Filters: search, project, assignee avatars, "Only my tasks", "Due this week", "Blocked". Cards show project, title, key (MC-14), due date, assignee, progress bar and blocked reason. "+ Create task", "+ Add task" in each column. Moving a card to Done sets progress to 100% |
| **Task detail / create** | Title, description, checklist, attachments, activity feed (comments, work logs, field changes, photos). Side panel: status, progress, assignee, project, priority, start/due, hours logged vs. estimate, created/updated info. Save / Delete |
| **Projects list** | Status tabs with counts (All, In progress, Planning, On hold, Completed), search. Table: project/customer, type, status, progress, due date. Summary cards: contract value (placeholder), steel in fabrication (t) |
| **New project** | Name, type (Infrastructure/Metro/Industrial/Commercial), PO/contract no., start and target dates, total steel (t), project manager, description. Stages: start from a template (Standard steel structure with 6 stages, Railings and staircases with 4, or Blank), drag to reorder, add stage. Customer name and contact details (stored for reference only) |
| **Project detail** | Header with status, PO, customer and contact, % progress, stages done, start/due dates, tonnage fabricated vs. total. Tabs: Stages and tasks (table: assignee, due, progress, status, "+ Add task"), Work logs. Edit project |
| **Employees** | Search, department filter. Table: name and designation, department, open, done, hours this week, last log, status (Active/Inactive), actions. "Add employee" form: name, designation, department, mobile, email (optional), role (Employee/Admin) |
| **Work logs** | Filters: employee, project, date range (Today / This week / Last 30 days). Stats: total hours, entries, project with the most hours, missing logs today. Table: date, employee, task, work done (photo count), hours. **Export CSV** |

### Employee
| Screen | Main contents |
|---|---|
| **Home: my tasks** | Greeting, "N tasks today". Stats: open, done, hours this week. Task cards with status, due date, project, progress. **Log today's work** form: task, hours, progress now, what was done, add photo, report blocked, save |
| **My board** | Segmented To do / In progress / Done with counts. Cards have "Log work" and "Move to Done" buttons. "Up next" list. Done-this-month summary (count, on time) |
| **Task detail** | Key, project, title, due date, priority, hours logged. Status toggle, progress, description, attachments, checklist (employee can tick items), comments, Report blocked, Log work |
| **Work history** | Weekly total with hours per day. Tabs: this week / last week / this month. Entries grouped by day, with photos. "+ Log today's work" |
| **Profile** | Photo, name, designation and department, employee ID. Stats: tasks done this month, hours this month, % done on time. Personal details, skills and certificates with expiry status (Valid / Renew soon), settings (alert toggles, language), change password, log out |

### Deferred: customer-facing screens
These are in the design but **not in the first version**:
- Customer status page (public link, no login)
- "Share with customer" box on Project detail (copy link, send on WhatsApp/email, regenerate link)
- Shared updates history (link views, resend, customers waiting for an update, message template, automatic Monday email)
- "Customer updates" tab on Project detail
- "Show to customer" option and customer-facing label on tasks and stages
- Welcome message on New project, "Send login details on WhatsApp" on Add employee

---

## 4. Responsive behaviour

| Area | Desktop (≥1024px) | Mobile (<768px) |
|---|---|---|
| **Admin navigation** | Top bar with sections: Dashboard, Task board, Projects, Employees, Work logs | Bottom tab bar (Dashboard, Board, Projects, More) or a menu drawer |
| **Employee navigation** | Top bar or sidebar | Bottom tab bar (Home, Board, History, Profile), as in the design |
| **Task board** | All three columns side by side | One column at a time with segmented tabs or swipe. Status changes use buttons ("Move to Done") or a status menu, because drag-and-drop is unreliable on touch screens |
| **Tables** (team, employees, projects, work logs) | Full tables | Stacked cards, or a table that scrolls sideways inside its box |
| **Task detail** | Main content with a side panel | Side-panel fields stacked above the content |
| **Forms** | Two columns where it fits | One column with large touch targets (at least 44px) |

The app is also a **PWA**, so admins and employees can install it on their phone's home screen and use the camera for photos.

---

## 5. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | One codebase for admin and employee areas. Server components and server actions mean no separate backend |
| UI | **Tailwind CSS + shadcn/ui** | Responsive utilities and ready-made accessible components (dialogs, tabs, selects, tables) |
| Fonts | **Inter** (body), **Barlow Semi Condensed** 600/700 (headings) | Same as the design |
| Drag-and-drop | **dnd-kit** | Kanban board on desktop |
| Database | **Supabase PostgreSQL** | Relational data: projects → stages → tasks → logs |
| ORM / migrations | **Drizzle ORM** + drizzle-kit | Typed queries and versioned migrations |
| Auth | **Supabase Auth** (email or phone + password) | Role stored in the `profiles` table and checked in middleware and on the server |
| Security | **Row Level Security** in Supabase, plus checks in server actions | Employees can only read and change what they are allowed to |
| File storage | **Supabase Storage** | Work-log photos, task attachments (PDF, XLSX), profile photos. Images are compressed on the phone before upload |
| Forms / validation | **react-hook-form + zod** | The same schemas are used on the client and the server |
| Data fetching | Server components; **TanStack Query** where screens need live updates | |
| Dates | **date-fns** (timezone Asia/Kolkata) | |
| Charts | Simple CSS bars to start (daily hours, progress) | No chart library needed at first |
| PWA | Web app manifest + service worker (e.g. Serwist) | Install on home screen, offline app shell |
| Scheduled jobs | **Vercel Cron** or **Supabase pg_cron** | Later phases: "missing logs" checks, reminders |
| Hosting | **Vercel** (app) + **Supabase** (DB, auth, storage) | Free tiers are enough to start |
| Quality | ESLint, Prettier, Vitest for logic, Playwright for key flows | |

### Design tokens (taken from the design)

| Token | Value | Use |
|---|---|---|
| Accent | `#D9480F` / hover `#C2410C` / `#9A3412` | Main buttons, links, active nav |
| Text | `#111827` (strong), `#374151` (body), `#5B6573` (muted) | |
| Background | `#F4F5F7` (page), `#FFFFFF` (cards) | |
| Borders | `#E2E5EA`, `#CBD2DA`, `#D1D5DB` | |
| Info / blue | `#1E4E79` on `#E3EEF8` | "In progress" pills, badges |
| Danger | `#B42318` | Overdue, blocked |

---

## 6. Data model (first version)

```
profiles            id (= auth user id), full_name, phone, email, role (admin|employee),
                    designation, department (workshop|qc|paint_shop|site|office),
                    employee_code (AT-0142), avatar_url, joined_on, reports_to,
                    emergency_contact, is_active, settings (jsonb), created_at

projects            id, code_prefix (MC, PW, MD), name, type (infrastructure|metro|industrial|commercial),
                    status (planning|in_progress|on_hold|completed), po_number,
                    start_date, target_date, total_steel_t, fabricated_steel_t,
                    manager_id → profiles, description,
                    customer_name, customer_contact_name, customer_phone, customer_email,
                    created_by, created_at, updated_at

stage_templates     id, name
stage_template_items id, template_id, position, name

stages              id, project_id, position, name, status, due_date
                    (progress is calculated from the stage's tasks)

tasks               id, project_id, stage_id (nullable), key (MC-14), title, description,
                    status (todo|in_progress|done), progress (0–100), priority (high|medium|low),
                    assignee_id → profiles, start_date, due_date, estimated_hours,
                    is_blocked, blocked_reason, position (order in column),
                    created_by, created_at, updated_at, completed_at

task_checklist_items id, task_id, position, label, is_done, done_by, done_at
task_comments       id, task_id, author_id, body, created_at
task_attachments    id, task_id, uploaded_by, file_path, file_name, mime, size, created_at
task_activity       id, task_id, actor_id, kind (status_change|progress_change|due_change|
                    assigned|comment|work_log|...), data (jsonb), created_at

work_logs           id, task_id, employee_id, work_date, hours, progress_before, progress_after,
                    notes, reported_blocked, created_at
work_log_photos     id, work_log_id, file_path, created_at

certifications      id, employee_id, name, detail, valid_until, completed_on
```

**Values calculated, not stored:** project % progress, "N of M stages done", open/done counts, hours per week, overdue (due date passed and not done), "missing logs today", % done on time.

**Business rules:**
- Moving a task to **Done** sets progress to 100% and records `completed_at`.
- Saving a work log updates the task's progress to the "progress now" value and writes an activity entry.
- "Report blocked" sets `is_blocked` and the reason, and the task then shows in the dashboard's "Overdue and blocked" list.
- Task keys are numbered per project: `<code_prefix>-<n>`.
- An inactive employee cannot sign in. Their past work logs are kept.

---

## 7. Room left for customer updates (if we build it later)

Nothing in this section is built now. The first version only keeps:
- customer contact fields on `projects`
- room for a later `customer_visible` / `customer_label` column on `stages` and `tasks`

If we go ahead later, we add:
- `status_links` (project_id, token, is_active, created_at). A long random token that can be revoked
- `status_link_views` (link_id, viewed_at, user_agent) for "Opened N times"
- `shares` (project_id, channel, recipient, message, sent_by, sent_at)
- `message_templates`
- a public `/status/[token]` page, read-only, showing only stages and tasks marked visible to the customer
- WhatsApp: start with `wa.me` click-to-send links (no Meta approval needed). Later, the WhatsApp Business Cloud API for automatic messages
- Email through Resend, plus an optional Monday digest run by cron

---

## 8. Routes (planned)

```
/login
/forgot-password

/admin                      Dashboard
/admin/board                Task board
/admin/tasks/new            Create task
/admin/tasks/[key]          Task detail
/admin/projects             Projects list
/admin/projects/new         New project
/admin/projects/[id]        Project detail
/admin/employees            Employees
/admin/work-logs            Work logs (+ CSV export)
/admin/settings             Stage templates, company settings

/app                        Employee home: my tasks + log work
/app/board                  My board
/app/tasks/[key]            Task detail
/app/log                    Log work (full-screen on mobile)
/app/history                Work history
/app/profile                Profile
```

Middleware sends users who aren't signed in to `/login`, and sends each signed-in user to `/admin` or `/app` by role. Admins can also open the employee views.

---

## 9. Build phases

### Phase 1: Foundation
- [ ] Set up Next.js + TypeScript + Tailwind + shadcn/ui, add fonts and design tokens
- [ ] Create the Supabase project, Drizzle schema and first migration, seed data (the design's sample projects and employees)
- [ ] Sign in, forgot password, role in `profiles`, middleware redirects
- [ ] Responsive layouts for admin and employee (top nav on desktop, bottom tabs or drawer on mobile)
- [ ] Row Level Security policies
- [ ] Deploy to Vercel (preview + production)

### Phase 2: Projects and stages
- [ ] Projects list (tabs, search, cards on mobile)
- [ ] New project with stage templates, reordering and custom stages
- [ ] Project detail (header stats, stages-and-tasks table, work logs tab)
- [ ] Edit project, manage stage templates

### Phase 3: Tasks
- [ ] Task board: columns, filters, drag-and-drop on desktop, tabs and status buttons on mobile
- [ ] Create and edit task
- [ ] Task detail: checklist, comments, attachments (Supabase Storage), activity feed
- [ ] Blocked flag and reason

### Phase 4: Employee experience
- [ ] Home: my tasks + "Log today's work" (hours, progress, notes, photos from the camera, report blocked)
- [ ] My board, task detail (tick checklist items, comment, change status)
- [ ] Work history (weekly hours per day, grouped entries)
- [ ] Profile (details, certificates with expiry status, settings, change password)
- [ ] PWA: manifest, icons, install prompt

### Phase 5: Admin oversight
- [ ] Employees: list, filters, add/edit, activate/deactivate, admin or employee role
- [ ] Work logs: filters, stats, missing logs today, CSV export
- [ ] Dashboard: stat cards, project progress, overdue and blocked, today's logs, team this week

### Phase 6: Polish and launch
- [ ] Empty, loading and error states. Check accessibility (contrast, labels, keyboard)
- [ ] Image compression, pagination for long lists
- [ ] Playwright tests for sign in, create project, create task, log work, move to Done
- [ ] Load real data, train users, go live

### Later / optional
- [ ] Customer updates (section 7), **if we decide to build it**
- [ ] Notifications: new-task alerts, 6 PM "log your work" reminder (web push, or WhatsApp later)
- [ ] Certificate expiry reminders
- [ ] More languages (Hindi or Marathi) with `next-intl`
- [ ] Offline work-log drafts that sync when the connection returns

---

## 10. Open questions

1. **Customer updates:** build later or drop? (Deferred)
2. **Sign-in by phone:** phone + password only, or also one-time codes by SMS? (SMS costs money and needs a provider)
3. **Contract value:** the design leaves it as a placeholder. Do we track project value at all?
4. **Who creates tasks:** only admins, or can employees add their own?
5. **Editing logs:** can an employee edit or delete a work log after saving, and for how long?
6. **Fabricated tonnage:** entered by hand on the project, or added up from work logs?
