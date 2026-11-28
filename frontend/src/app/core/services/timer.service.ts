import { Injectable, signal, computed } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TimerService {
  private timerInterval: any = null;

  seconds = signal<number>(0);
  isRunning = signal<boolean>(false);
  activeTask = signal<string>('Deep Work Session');

  formattedTime = computed(() => {
    const totalSec = this.seconds();
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    const pad = (n: number) => n.toString().padStart(2, '0');
    if (hrs > 0) {
      return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }
    return `${pad(mins)}:${pad(secs)}`;
  });

  constructor() {
    const savedSec = localStorage.getItem('relife_timer_sec');
    const savedTask = localStorage.getItem('relife_timer_task');
    if (savedSec) {
      this.seconds.set(parseInt(savedSec, 10) || 0);
    }
    if (savedTask) {
      this.activeTask.set(savedTask);
    }
  }

  start(taskName?: string): void {
    if (taskName) {
      this.activeTask.set(taskName);
      localStorage.setItem('relife_timer_task', taskName);
    }
    if (this.isRunning()) return;

    this.isRunning.set(true);
    this.timerInterval = setInterval(() => {
      const next = this.seconds() + 1;
      this.seconds.set(next);
      localStorage.setItem('relife_timer_sec', next.toString());
    }, 1000);
  }

  pause(): void {
    if (!this.isRunning()) return;
    this.isRunning.set(false);
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  toggle(taskName?: string): void {
    if (this.isRunning()) {
      this.pause();
    } else {
      this.start(taskName);
    }
  }

  reset(): void {
    this.pause();
    this.seconds.set(0);
    localStorage.removeItem('relife_timer_sec');
  }

  setActiveTask(taskName: string): void {
    this.activeTask.set(taskName);
    localStorage.setItem('relife_timer_task', taskName);
  }
}
