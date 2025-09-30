import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'

interface ConfirmOptions {
  title?: string
  description?: string
  confirmText?: string
  cancelText?: string
  variant?: 'default' | 'destructive'
}

interface ConfirmContextType {
  confirm: (options?: ConfirmOptions) => Promise<boolean>
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined)

interface ConfirmProviderProps {
  children: ReactNode
}

export const ConfirmProvider: React.FC<ConfirmProviderProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [options, setOptions] = useState<ConfirmOptions>({})
  const [resolveRef, setResolveRef] = useState<{
    resolve: (value: boolean) => void
  } | null>(null)

  const confirm = useCallback((confirmOptions: ConfirmOptions = {}): Promise<boolean> => {
    return new Promise((resolve) => {
      setOptions({
        title: 'Confirmar ação',
        description: 'Tem certeza que deseja continuar? Esta ação não pode ser desfeita.',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar',
        variant: 'destructive',
        ...confirmOptions,
      })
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

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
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
    </ConfirmContext.Provider>
  )
}

export const useGlobalConfirm = (): ConfirmContextType => {
  const context = useContext(ConfirmContext)
  if (context === undefined) {
    throw new Error('useGlobalConfirm must be used within a ConfirmProvider')
  }
  return context
}

// Função global para ser usada no api.ts
let globalConfirmFunction: ((options?: ConfirmOptions) => Promise<boolean>) | null = null

export const setGlobalConfirmFunction = (confirmFn: (options?: ConfirmOptions) => Promise<boolean>) => {
  globalConfirmFunction = confirmFn
}

export const getGlobalConfirmFunction = () => globalConfirmFunction

export default ConfirmProvider