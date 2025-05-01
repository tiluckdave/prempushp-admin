"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard/header"
import { ProductsTable } from "@/components/dashboard/products/products-table"
import { Button } from "@/components/ui/button"
import { PlusCircle, Search } from "lucide-react"
import { ProductForm } from "@/components/dashboard/products/product-form"
import { db } from "@/lib/firebase"
import { collection, getDocs, query, orderBy } from "firebase/firestore"
import type { Product } from "@/types/product"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [sortField, setSortField] = useState<string>("createdAt")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [featuredFilter, setFeaturedFilter] = useState("")

  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchCategories()
        await fetchProducts()
      } catch (error) {
        console.error("Error fetching data:", error)
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  useEffect(() => {
    applyFiltersAndSort()
  }, [products, searchTerm, categoryFilter, sortField, sortDirection, featuredFilter])

  const fetchCategories = async () => {
    try {
      const categoriesQuery = query(collection(db, "categories"), orderBy("name"))
      const snapshot = await getDocs(categoriesQuery)

      const categoryList = snapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name,
      }))

      setCategories(categoryList)
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }

  const fetchProducts = async () => {
    try {
      const productsQuery = query(collection(db, "products"), orderBy("createdAt", "desc"))
      const snapshot = await getDocs(productsQuery)

      const productItems = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[]

      setProducts(productItems)
      setFilteredProducts(productItems)
      setLoading(false)
    } catch (error) {
      console.error("Error fetching products:", error)
      setLoading(false)
    }
  }

  const applyFiltersAndSort = () => {
    let result = [...products]

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(term) ||
          product.shortDescription.toLowerCase().includes(term) ||
          (product.longDescription && product.longDescription.toLowerCase().includes(term)),
      )
    }

    // Apply category filter
    if (categoryFilter && categoryFilter !== "all") {
      result = result.filter((product) => product.category?.id === categoryFilter)
    }

    // Apply featured filter
    if (featuredFilter) {
      if (featuredFilter === "featured") {
        result = result.filter((product) => product.featured)
      } else if (featuredFilter === "not-featured") {
        result = result.filter((product) => !product.featured)
      }
    }

    // Apply sorting
    result.sort((a, b) => {
      let valueA: any
      let valueB: any

      switch (sortField) {
        case "name":
          valueA = a.name.toLowerCase()
          valueB = b.name.toLowerCase()
          break
        case "category":
          valueA = a.category?.name?.toLowerCase() || ""
          valueB = b.category?.name?.toLowerCase() || ""
          break
        case "featured":
          valueA = a.featured ? 1 : 0
          valueB = b.featured ? 1 : 0
          break
        case "createdAt":
        default:
          valueA = a.createdAt?.toMillis() || 0
          valueB = b.createdAt?.toMillis() || 0
          break
      }

      if (sortDirection === "asc") {
        return valueA > valueB ? 1 : -1
      } else {
        return valueA < valueB ? 1 : -1
      }
    })

    setFilteredProducts(result)
  }

  const handleAddProduct = () => {
    setEditingProduct(null)
    setShowForm(true)
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setShowForm(true)
  }

  const handleProductUpdate = (updatedProducts: Product[]) => {
    setProducts(updatedProducts)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingProduct(null)
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }

  const handleCategoryFilterChange = (value: string) => {
    setCategoryFilter(value)
  }

  const handleFeaturedFilterChange = (value: string) => {
    setFeaturedFilter(value)
  }

  const handleSortChange = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <DashboardHeader title="Products" />
      <main className="flex-1 p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Manage Products</h2>
          <Button onClick={handleAddProduct}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search products..." className="pl-8" value={searchTerm} onChange={handleSearchChange} />
          </div>

          <Select value={categoryFilter} onValueChange={handleCategoryFilterChange}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={featuredFilter} onValueChange={handleFeaturedFilterChange}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by featured" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Products</SelectItem>
              <SelectItem value="featured">Featured Only</SelectItem>
              <SelectItem value="not-featured">Non-Featured Only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <ProductsTable
          products={filteredProducts}
          loading={loading}
          onEdit={handleEditProduct}
          onProductUpdate={handleProductUpdate}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSortChange}
        />

        {showForm && (
          <ProductForm product={editingProduct} onClose={handleCloseForm} onProductUpdate={handleProductUpdate} />
        )}
      </main>
    </div>
  )
}
