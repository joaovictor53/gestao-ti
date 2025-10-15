"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Package, Plus, Minus } from "lucide-react";
import type { Supply } from "@/lib/data";
import { useSupplyActions } from "@/actions/supply-actions";

interface StockUpdateDialogProps {
  supply: Supply;
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

export function StockUpdateDialog({
  supply,
  onSuccess,
  trigger,
}: StockUpdateDialogProps) {
  const [open, setOpen] = useState(false);
  const { updateStock } = useSupplyActions();
  const [operation, setOperation] = useState<"add" | "subtract">("add");
  const [quantity, setQuantity] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity > 0) {
      updateStock(supply.id, {
        quantidade: quantity,
        tipo: operation === "add" ? "entrada" : "saida",
      });
      setOpen(false);
      onSuccess?.();
      setQuantity(1);
      setOperation("add");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            variant="outline"
            className="bg-blue-50 hover:bg-blue-100 text-blue-700"
          >
            <Package className="h-4 w-4 mr-2" />
            Atualizar Estoque
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Atualizar Estoque
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-gray-70 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-1">{supply.name}</h3>
            <p className="text-sm text-gray-600">
              Estoque atual:{" "}
              <span className="font-medium">
                {supply.currentStock} unidades
              </span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="operation">Operação</Label>
              <Select
                value={operation}
                onValueChange={(value: "add" | "subtract") =>
                  setOperation(value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="add">
                    <div className="flex items-center gap-2">
                      <Plus className="h-4 w-4 text-green-600" />
                      Adicionar ao estoque
                    </div>
                  </SelectItem>
                  <SelectItem value="subtract">
                    <div className="flex items-center gap-2">
                      <Minus className="h-4 w-4 text-red-600" />
                      Retirar do estoque
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="quantity">Quantidade</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                max={
                  operation === "subtract"
                    ? supply.currentStock
                    : supply.maxStock
                }
                value={quantity}
                onChange={(e) =>
                  setQuantity(Number.parseInt(e.target.value) || 1)
                }
                required
              />
              {operation === "subtract" && quantity > supply.currentStock && (
                <p className="text-sm text-red-600 mt-1">
                  Quantidade não pode ser maior que o estoque atual (
                  {supply.currentStock})
                </p>
              )}
            </div>

            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-800">
                <span className="font-medium">Novo estoque:</span>{" "}
                {operation === "add"
                  ? supply.currentStock + quantity
                  : Math.max(0, supply.currentStock - quantity)}{" "}
                unidades
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className={
                  operation === "add"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }
                disabled={
                  operation === "subtract" && quantity > supply.currentStock
                }
              >
                {operation === "add" ? "Adicionar" : "Retirar"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
