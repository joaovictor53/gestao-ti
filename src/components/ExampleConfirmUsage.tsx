import React from 'react'
import { Button } from '@/components/ui/button'
import { useConfirm } from '@/hooks/use-confirm'
import { useGlobalConfirm } from '@/contexts/ConfirmContext'

// Exemplo de como usar confirmação local com useConfirm
const ExampleLocalConfirm = () => {
  const { confirm, ConfirmComponent } = useConfirm()

  const handleLocalAction = async () => {
    const confirmed = await confirm({
      title: 'Ação Local',
      description: 'Esta é uma confirmação local usando o hook useConfirm.',
      confirmText: 'Prosseguir',
      cancelText: 'Cancelar',
      variant: 'default'
    })

    if (confirmed) {
      console.log('Ação confirmada localmente!')
    }
  }

  return (
    <div>
      <Button onClick={handleLocalAction}>
        Teste Confirmação Local
      </Button>
      <ConfirmComponent />
    </div>
  )
}

// Exemplo de como usar confirmação global com useGlobalConfirm
const ExampleGlobalConfirm = () => {
  const { confirm } = useGlobalConfirm()

  const handleGlobalAction = async () => {
    const confirmed = await confirm({
      title: 'Ação Global',
      description: 'Esta é uma confirmação global usando o contexto.',
      confirmText: 'Executar',
      cancelText: 'Cancelar',
      variant: 'destructive'
    })

    if (confirmed) {
      console.log('Ação confirmada globalmente!')
    }
  }

  return (
    <Button onClick={handleGlobalAction} variant="destructive">
      Teste Confirmação Global
    </Button>
  )
}

// Componente principal de exemplo
const ExampleConfirmUsage = () => {
  return (
    <div className="space-y-4 p-4">
      <h3 className="text-lg font-semibold">Exemplos de Uso de Confirmação</h3>
      <div className="space-y-2">
        <ExampleLocalConfirm />
        <ExampleGlobalConfirm />
      </div>
      <div className="text-sm text-muted-foreground">
        <p><strong>Confirmação Local:</strong> Usa o hook useConfirm para confirmações específicas do componente.</p>
        <p><strong>Confirmação Global:</strong> Usa o contexto global, ideal para ações de exclusão via API.</p>
        <p><strong>Exclusões via API:</strong> Automaticamente usam o modal personalizado em vez de window.confirm().</p>
      </div>
    </div>
  )
}

export default ExampleConfirmUsage