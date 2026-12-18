# Enterprise Leave Management System (LMS)

> **Cross-Platform Leave Management Application** built with **Angular 18**, **Ionic 8**, **PrimeNG 18**, and **Capacitor 6** (Web & Android).

---

## Overview

This Leave Management System provides a role-based enterprise workflow for applying, tracking, and approving employee leave requests across web and mobile (Android via Capacitor). It separates views and capabilities across four organizational roles: **Admin**, **HR**, **Project Manager**, and **Employee**.

---

## Key Features

- **Role-Based Dashboards:** Dedicated dashboard components for Admin (`admin-dashboard`), HR (`hr-dashboard`), Project Manager (`project-manager-dashboard`), and Employee (`employee-dashboard`).
- **Leave Application & Approval:** Structured leave submission (`apply-leave`) and manager/HR approval workflow (`approve-leave`).
- **Route Guards & HTTP Interceptor:** Protected navigation via `authGuard` and `loginGuard`, plus centralized token/error handling in `http.interceptor.ts`.
- **Notifications & Skeleton Loaders:** Real-time notification center (`NotificationsComponent`), toast feedback (`ToastService`), and loading skeletons (`SkeletonLoaderComponent`).
- **Mobile Ready:** Configured with Capacitor 6 (`@capacitor/android`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/keyboard`, `@capacitor/status-bar`).

---

## Architecture

```mermaid
flowchart TB
    User["Employee / PM / HR / Admin"] --> UI["Ionic 8 + Angular 18 + PrimeNG UI"]
    UI --> Guards["authGuard / loginGuard"]
    Guards --> Dashboards["Role Dashboards (Admin, HR, PM, Employee)"]
    Dashboards --> Services["AuthService / DashboardService / NotificationService"]
    Services --> Interceptor["HTTP Interceptor"]
    Interceptor --> API["Backend REST API"]
    UI --> Cap["Capacitor 6 (Android Native Bridge)"]
```

---

## Technology Stack

- **Framework:** Angular 18, Ionic Angular 8, TypeScript 5.4
- **UI & Styling:** PrimeNG 18 (`@primeng/themes`), PrimeFlex 3, PrimeIcons 7, Ionicons 7, Swiper 11
- **Mobile Runtime:** Capacitor 6 (`@capacitor/android`, `@capacitor/core`)
- **Utilities:** RxJS 7.8, `date-fns` 4.1, `ngx-skeleton-loader`, `ngx-ui-loader`
- **Testing & Linting:** Jasmine, Karma, Angular ESLint

---

## Project Structure

```text
src/app/
├── auth/login/                      # Authentication page
├── guard/                           # authGuard & loginGuard
├── interceptors/                    # Centralized HTTP interceptor
├── services/                        # Auth, Dashboard, Notification, Loader, Toast, Shared
├── shared/                          # Header, Notifications, Skeleton Loader
├── tab1/
│   ├── approve-leave/               # Leave approval workflow
│   └── components/
│       ├── admin-dashboard/
│       ├── employee-dashboard/
│       ├── hr-dashboard/
│       └── project-manager-dashboard/
└── tabs/                            # Tabbed navigation routes
```

---

## Installation & Running Locally

### Prerequisites
- Node.js 18+ and npm
- Angular CLI (`npm install -g @angular/cli`)

### Setup & Run
```bash
npm install
npm start
```
The app serves at `http://localhost:4200/`.

### Build & Test
```bash
npm run build      # Production Angular build
npm test           # Run Karma/Jasmine unit tests
npm run lint       # Run Angular ESLint
```

### Android Build (Capacitor)
```bash
npm run build
npx cap sync android
npx cap open android
```

---

## Security Considerations

- Authentication state is enforced at the router level via `authGuard` and `loginGuard`.
- API requests pass through `http.interceptor.ts` for consistent authorization header injection and error handling.
- See [SECURITY.md](SECURITY.md) for reporting guidelines.
