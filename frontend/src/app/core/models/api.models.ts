export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  currency: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  userId: number;
  name: string;
  email: string;
  role: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  category?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  dueDate?: string;
  recurrence?: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskRequest {
  title: string;
  description?: string;
  category?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate?: string;
  recurrence?: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
}

export interface EventItem {
  id: number;
  title: string;
  description?: string;
  eventDate: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  reminderAt?: string;
  createdAt: string;
}

export interface EventRequest {
  title: string;
  description?: string;
  eventDate: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  reminderAt?: string;
}

export interface Habit {
  id: number;
  name: string;
  description?: string;
  frequency: 'DAILY' | 'WEEKLY';
  currentStreak: number;
  bestStreak: number;
  createdAt: string;
  completedToday?: boolean;
}

export interface HabitLog {
  id: number;
  habitId: number;
  logDate: string;
  completed: boolean;
  createdAt: string;
}

export interface Expense {
  id: number;
  amount: number;
  category: string;
  expenseDate: string;
  note?: string;
  createdAt: string;
}

export interface ExpenseRequest {
  amount: number;
  category: string;
  expenseDate: string;
  note?: string;
}

export interface CategorySpending {
  category: string;
  totalAmount: number;
  percentage: number;
}

export interface ExpenseSummary {
  todayTotal: number;
  weekTotal: number;
  monthTotal: number;
  categoryBreakdown: CategorySpending[];
}

export interface Note {
  id: number;
  title: string;
  body?: string;
  tags?: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NoteRequest {
  title: string;
  body?: string;
  tags?: string;
  pinned?: boolean;
}

export interface Milestone {
  id: number;
  goalId: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface Goal {
  id: number;
  title: string;
  description?: string;
  targetDate?: string;
  totalMilestones: number;
  completedMilestones: number;
  progressPercentage: number;
  milestones: Milestone[];
  createdAt: string;
}

export interface GoalRequest {
  title: string;
  description?: string;
  targetDate?: string;
}

export interface DashboardSummary {
  todayTasks: Task[];
  pendingTasksCount: number;
  completedTasksTodayCount: number;
  overdueTasksCount: number;
  upcomingEvents: EventItem[];
  todayHabits: Habit[];
  habitsCompletedTodayCount: number;
  totalHabitsCount: number;
  weeklySpending: number;
  monthlySpending: number;
  totalGoalsCount: number;
  totalNotesCount: number;
}

export interface SimpleSearch {
  query: string;
  tasks: Task[];
  notes: Note[];
  events: EventItem[];
  goals: Goal[];
}

export interface HabitWeeklySummary {
  id: number;
  name: string;
  frequency: string;
  checkInsThisWeek: number;
  currentStreak: number;
  longestStreak: number;
}

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  tasksCompletedCount: number;
  tasksPendingCount: number;
  tasksOverdueCount: number;
  taskCompletionRate: number;
  completedTasks: Task[];
  totalHabitsCount: number;
  habitCheckInsCount: number;
  habitConsistencyRate: number;
  bestStreak: number;
  habitSummaries: HabitWeeklySummary[];
  eventsCount: number;
  events: EventItem[];
  weeklySpending: number;
  previousWeekSpending: number;
  categoryBreakdown: CategorySpending[];
  totalGoalsCount: number;
  milestonesCompletedCount: number;
  notesCreatedCount: number;
  notesTotalCount: number;
}
