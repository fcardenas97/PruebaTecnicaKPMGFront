"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Edit, Plus, Save, X } from "lucide-react"
import { UUID } from "crypto"

interface Product {
  id: UUID
  name: string
  price: number
  stock: number
}

export default function ProductCrud() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<UUID | null>(null)
  const [formData, setFormData] = useState({ name: "", stock: 0, price: 0 })

  // URL base de la API - cambiar por tu endpoint
  const API_BASE = "https://localhost:7034/api/products"

  // Cargar usuarios al montar el componente
  useEffect(() => {
    fetchProducts()
  }, [])

  // Obtener todos los productos
  const fetchProducts = async () => {
    setLoading(true)
    try {
      const response = await fetch(API_BASE)
      const data = await response.json()
      setProducts(data.slice(0, 5))
    } catch (error) {
      console.error("Error al cargar productos:", error)
    } finally {
      setLoading(false)
    }
  }

  
  const createProduct = async () => {
    if (!formData.name || !formData.price || !formData.price) return

    setLoading(true)
    try {
      const response = await fetch(API_BASE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })
      const newProduct = await response.json()

      setProducts([newProduct, ...products])
      setFormData({ name: "", price: 0, stock: 0 })
    } catch (error) {
      console.error("Error al crear producto:", error)
    } finally {
      setLoading(false)
    }
  }

  // Actualizar producto
  const updateProduct = async (id: UUID) => {
    if (!formData.name || !formData.price || !formData.stock) return

    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, ...formData }),
      })
      const updatedProduct = await response.json()

      setProducts(products.map((product) => (product.id === id ? { ...product, ...formData } : product)))
      setEditingId(null)
      setFormData({ name: "", price: 0, stock: 0 })
    } catch (error) {
      console.error("Error al actualizar producto:", error)
    } finally {
      setLoading(false)
    }
  }

  // Eliminar producto
  const deleteProduct = async (id: UUID) => {
    setLoading(true)
    try {
      await fetch(`${API_BASE}/${id}`, {
        method: "DELETE",
      })
      setProducts(products.filter((product) => product.id !== id))
    } catch (error) {
      console.error("Error al eliminar producto:", error)
    } finally {
      setLoading(false)
    }
  }

  // Iniciar edición
  const startEdit = (product: Product) => {
    setEditingId(product.id)
    setFormData({ name: product.name, price: product.price, stock: product.stock })
  }

  // Cancelar edición
  const cancelEdit = () => {
    setEditingId(null)
    setFormData({ name: "", price: 0, stock: 0 })
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Formulario para crear/editar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            {editingId ? "Editar Producto" : "Crear Nuevo Producto"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="text-sm font-medium">Nombre</label>
              <Input
                placeholder="Nombre del producto"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium">Precio</label>
              <Input
                placeholder="1000"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) })}
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium">Stock</label>
              <Input
                placeholder="1"
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
              />
            </div>
            <div className="flex gap-2">
              {editingId ? (
                <>
                  <Button onClick={() => updateProduct(editingId)} disabled={loading} size="sm">
                    <Save className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" onClick={cancelEdit} size="sm">
                    <X className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <Button onClick={createProduct} disabled={loading} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de usuarios */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Productos</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && products.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">Cargando productos...</div>
          ) : products.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No hay productos registrados</div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">{product.name}</h3>
                    <p className="text-sm text-muted-foreground">{product.price}</p>
                    <p className="text-sm text-muted-foreground">{product.stock}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => startEdit(product)} disabled={loading}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => deleteProduct(product.id)} disabled={loading}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
