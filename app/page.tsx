import ProductCrud from "@/components/product-crud"
import UserCrud from "@/components/product-crud"

export default function Home() {
  return (
    <main className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8 text-center">Default app</h1>
      <ProductCrud />
    </main>
  )
}
