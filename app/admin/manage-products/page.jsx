"use client"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import Link from "next/link"
import toast from 'react-hot-toast'

export default function ManageProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const { data: products, error } = await supabase
        .from("products")
        .select("*")
        .order('created_at', { ascending: false })

      if (error) throw error

      // Get signed URLs for all product images
      const productsWithUrls = await Promise.all(products.map(async (product) => {
        if (product.image_url) {
          try {
            // Get a signed URL that expires in 1 hour
            const { data, error: urlError } = await supabase.storage
              .from('products')
              .createSignedUrl(product.image_url, 3600);

            if (urlError) {
              console.error('Error getting signed URL:', urlError);
              return { ...product, image_url: null };
            }

            return {
              ...product,
              image_url: data?.signedUrl || null
            };
          } catch (err) {
            console.error('Error processing image for product:', product.name, err);
            return { ...product, image_url: null };
          }
        }
        return product;
      }));

      setProducts(productsWithUrls || [])
    } catch (err) {
      console.error('Error fetching products:', err)
      setError('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  const deleteProduct = async (id) => {
    try {
      setDeleteLoading(id)
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id)

      if (error) throw error

      setProducts(products.filter(p => p.id !== id))
    } catch (err) {
      console.error('Error deleting product:', err)
     toast.error('Failed to delete product. Please try again.')
    } finally {
      setDeleteLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white p-4 rounded-lg shadow mb-4">
              <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
              <div className="h-4 bg-gray-100 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
          <button
            onClick={fetchProducts}
            className="mt-3 text-sm text-red-600 hover:text-red-500 font-medium"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage Products</h1>
          <div className="flex space-x-4">
          <Link
            href="/products"
            className="bg-red-900 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Home Page
          </Link>

<Link
            href="/anlys"
            className="bg-red-900 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Chat
          </Link>

          <Link
            href="/admin/add-product"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
              Add New Product
          </Link></div>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          {products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No products found</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {products.map((p) => (
                <li key={p.id} className="px-6 py-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      {p.image_url && (
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="h-16 w-16 rounded-lg object-cover mr-4"
                        />
                      )}
                      <div>
                        <h2 className="text-lg font-semibold text-gray-900">{p.name}</h2>
                        <p className="text-gray-600">PKR {p.price?.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Link
                        href={`/admin/edit-product/${p.id}`}
                        className="text-blue-600 hover:text-blue-800 px-3 py-2 rounded-md text-sm font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        className={`text-red-600 hover:text-red-800 px-3 py-2 rounded-md text-sm font-medium disabled:opacity-50 ${
                          deleteLoading === p.id ? 'cursor-not-allowed' : ''
                        }`}
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this product?')) {
                            deleteProduct(p.id)
                          }
                        }}
                        disabled={deleteLoading === p.id}
                      >
                        {deleteLoading === p.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
