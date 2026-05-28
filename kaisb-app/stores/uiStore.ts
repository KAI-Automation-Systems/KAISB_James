import { create } from 'zustand'

type ToastType = 'success' | 'error' | 'info'

interface Toast {
  id: string
  message: string
  type: ToastType
}

interface ConfirmDialog {
  open: boolean
  message: string
  onConfirm: () => void
}

interface UiState {
  toasts: Toast[]
  confirmDialog: ConfirmDialog | null
  addToast: (message: string, type: ToastType) => void
  removeToast: (id: string) => void
  openConfirm: (message: string, onConfirm: () => void) => void
  closeConfirm: () => void
}

export const useUiStore = create<UiState>((set, get) => ({
  toasts: [],
  confirmDialog: null,
  addToast: (message, type) => {
    const id = crypto.randomUUID()
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }))
    setTimeout(() => {
      get().removeToast(id)
    }, 4000)
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  openConfirm: (message, onConfirm) =>
    set({ confirmDialog: { open: true, message, onConfirm } }),
  closeConfirm: () => set({ confirmDialog: null }),
}))
