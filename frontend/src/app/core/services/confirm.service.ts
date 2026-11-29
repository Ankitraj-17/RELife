import { Injectable, signal } from '@angular/core';

export interface ConfirmState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: (() => void) | null;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmService {
  state = signal<ConfirmState>({
    open: false,
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?',
    confirmLabel: 'Delete',
    onConfirm: null
  });

  ask(options: { title: string; message: string; confirmLabel?: string; onConfirm: () => void }): void {
    this.state.set({
      open: true,
      title: options.title,
      message: options.message,
      confirmLabel: options.confirmLabel || 'Delete',
      onConfirm: options.onConfirm
    });
  }

  confirm(): void {
    const fn = this.state().onConfirm;
    this.close();
    if (fn) fn();
  }

  close(): void {
    this.state.update(s => ({ ...s, open: false, onConfirm: null }));
  }
}
