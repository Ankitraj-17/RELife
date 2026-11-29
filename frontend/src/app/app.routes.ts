import { Routes } from '@angular/router';
import { authGuard, landingGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './shared/components/layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [landingGuard],
    loadComponent: () => import('./pages/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'welcome',
    canActivate: [landingGuard],
    loadComponent: () => import('./pages/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'onboarding',
    canActivate: [landingGuard],
    loadComponent: () => import('./pages/onboarding/onboarding.component').then(m => m.OnboardingComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/auth/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'app',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'tasks',
        loadComponent: () => import('./pages/tasks/tasks.component').then(m => m.TasksComponent)
      },
      {
        path: 'events',
        loadComponent: () => import('./pages/events/events.component').then(m => m.EventsComponent)
      },
      {
        path: 'habits',
        loadComponent: () => import('./pages/habits/habits.component').then(m => m.HabitsComponent)
      },
      {
        path: 'expenses',
        loadComponent: () => import('./pages/expenses/expenses.component').then(m => m.ExpensesComponent)
      },
      {
        path: 'notes',
        loadComponent: () => import('./pages/notes/notes.component').then(m => m.NotesComponent)
      },
      {
        path: 'goals',
        loadComponent: () => import('./pages/goals/goals.component').then(m => m.GoalsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent)
      },
      {
        path: 'reviews',
        loadComponent: () => import('./pages/reviews/reviews.component').then(m => m.ReviewsComponent)
      },
      {
        path: 'weekly-report',
        loadComponent: () => import('./pages/weekly-report/weekly-report.component').then(m => m.WeeklyReportComponent)
      }
    ]
  },
  // Also keep direct paths like /dashboard, /tasks, etc. for backward compatibility
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'tasks',
        loadComponent: () => import('./pages/tasks/tasks.component').then(m => m.TasksComponent)
      },
      {
        path: 'events',
        loadComponent: () => import('./pages/events/events.component').then(m => m.EventsComponent)
      },
      {
        path: 'habits',
        loadComponent: () => import('./pages/habits/habits.component').then(m => m.HabitsComponent)
      },
      {
        path: 'expenses',
        loadComponent: () => import('./pages/expenses/expenses.component').then(m => m.ExpensesComponent)
      },
      {
        path: 'notes',
        loadComponent: () => import('./pages/notes/notes.component').then(m => m.NotesComponent)
      },
      {
        path: 'goals',
        loadComponent: () => import('./pages/goals/goals.component').then(m => m.GoalsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent)
      },
      {
        path: 'reviews',
        loadComponent: () => import('./pages/reviews/reviews.component').then(m => m.ReviewsComponent)
      },
      {
        path: 'weekly-report',
        loadComponent: () => import('./pages/weekly-report/weekly-report.component').then(m => m.WeeklyReportComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
