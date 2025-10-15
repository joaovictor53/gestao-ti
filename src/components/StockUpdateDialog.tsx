"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Minus, Package } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Supply {
  id: string
  name: string
  stock: number
  minStock: number
  unitPrice: string
  supplier: string
  location: string
}

interface StockUpdateDialogProps {
  supply: Supply
  operation: "add" | "subtract"
  trigger?: React.ReactNode
  onStockUpdate: (supplyId: string, newStock: number, operation: 'add' | 'subtract', quantity: number, reason: string) => void
}

export function StockUpdateDialog({ supply, operation, trigger, onStockUpdate }: StockUpdateDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [quantity, setQuantity] = useState(1)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const newStock = operation === "add" 
        ? supply.stock + quantity 
        : Math.max(0, supply.stock - quantity)
      
      // Simular chamada para API
      await new Promise(resolve => setTimeout(resolve, 500))
      
      onStockUpdate(supply.id, newStock, operation, quantity, `${operation === "add" ? "Adição" : "Remoção"} de estoque`)
      
      toast({
        title: "Estoque atualizado",
        description: `${supply.name} - ${operation === "add" ? "Adicionado" : "Removido"} ${quantity} unidade(s)`,
      })
      
      setOpen(false)
      setQuantity(1)
    } catch (error) {
      setError("Erro ao atualizar estoque")
    } finally {
      setIsLoading(false)
    }
  }

  const title = operation === "add" ? "Adicionar ao Estoque" : "Remover do Estoque"
  const description = operation === "add" ? "Adicionar unidades ao estoque atual" : "Remover unidades do estoque atual"
  const icon = operation === "add" ? <Plus className="h-5 w-5" /> : <Minus className="h-5 w-5" />

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {icon}
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Package className="h-4 w-4 text-primary" />
              <h4 className="font-medium">{supply.name}</h4>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <p>Estoque atual: <span className="font-bold">{supply.stock}</span> unidades</p>
              <p>Estoque mínimo: <span className="font-medium">{supply.minStock}</span> unidades</p>
              <p>Fornecedor: {supply.supplier}</p>
              <p>Preço unitário: {supply.unitPrice}</p>
            </div>
          </div>

          <div>
            <Label htmlFor="quantity">Quantidade</Label>
            <Input
              id="quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Number.parseInt(e.target.value) || 1)}
              min="1"
              max={operation === "subtract" ? supply.stock : undefined}
              required
              disabled={isLoading}
            />
            {operation === "subtract" && quantity > supply.stock && (
              <p className="text-sm text-red-600 mt-1">Quantidade não pode ser maior que o estoque atual</p>
            )}
          </div>

          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-blue-800">
              Novo estoque:{" "}
              <span className="font-bold">
                {operation === "add" ? supply.stock + quantity : Math.max(0, supply.stock - quantity)}{" "}
                unidades
              </span>
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading || (operation === "subtract" && quantity > supply.stock)}
              className={operation === "add" ? "bg-green-600 hover:bg-green-700" : "bg-orange-600 hover:bg-orange-700"}
            >
              {isLoading ? "Atualizando..." : title}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}