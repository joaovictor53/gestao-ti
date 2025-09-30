import React, { useState, useCallback } from 'react'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'

interface ConfirmOptions {
  title?: string
  description?: string
  confirmText?: string
  cancelText?: string
  variant?: 'default' | 'destructive'
}

export const useConfirm = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [options, setOptions] = useState<ConfirmOptions>({})
  const [resolveRef, setResolveRef] = useState<{
    resolve: (value: boolean) => void
  } | null>(null)

  const confirm = useCallback((confirmOptions: ConfirmOptions = {}): Promise<boolean> => {
    return new Promise((resolve) => {
      setOptions(confirmOptions)
      setIsOpen(true)
      setResolveRef({ resolve })
    })
  }, [])

  const handleConfirm = useCallback(() => {
    if (resolveRef) {
      resolveRef.resolve(true)
      setResolveRef(null)
    }
    setIsOpen(false)
  }, [resolveRef])

  const handleCancel = useCallback(() => {
    if (resolveRef) {
      resolveRef.resolve(false)
      setResolveRef(null)
    }
    setIsOpen(false)
  }, [resolveRef])

  const ConfirmComponent = useCallback(() => (
    <ConfirmDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          handleCancel()
        }
      }}
      title={options.title}
      description={options.description}
      confirmText={options.confirmText}
      cancelText={options.cancelText}
      variant={options.variant}
      onConfirm={handleConfirm}
    />
  ), [isOpen, options, handleConfirm, handleCancel])

  return {
    confirm,
    ConfirmComponent,
  }
}

export default useConfirm