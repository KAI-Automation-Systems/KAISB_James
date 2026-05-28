'use client'

import { useUiStore } from '@/stores/uiStore'

export function ConfirmDialog() {
  const confirmDialog = useUiStore((s) => s.confirmDialog)
  const closeConfirm = useUiStore((s) => s.closeConfirm)

  if (!confirmDialog?.open) return null

  const handleConfirm = () => {
    confirmDialog.onConfirm()
    closeConfirm()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="mx-4 w-full max-w-md rounded-lg border border-gray-700 bg-gray-900 p-6 shadow-xl">
        <p className="mb-6 text-gray-100">{confirmDialog.message}</p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={closeConfirm}
            className="rounded-md px-4 py-2 text-sm text-gray-300 hover:bg-gray-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-md bg-white px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}
