'use client'
import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Navebar from "@/app/navebar/nave"

export default function AnalyticsDashboard() {
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // safe number
  const toNum = v => {
    const n = Number(v)
    return Number.isFinite(n) ? n : 0
  }

  async function fetchCart() {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase.from('cart').select('*')
      if (error) throw error
      setCart(data || [])
    } catch (err) {
      console.error('Fetch cart error', err)
      setError(err.message || 'Failed to load cart')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCart()
    // optional: realtime subscription can be added if needed
  }, [])

  // Update quantity (optimistic UI)
  async function updateQuantity(id, newQty) {
    const prev = [...cart]
    setCart(prev.map(i => (String(i.id) === String(id) ? { ...i, quantity: newQty } : i)))
    try {
      const { error } = await supabase.from('cart').update({ quantity: newQty }).eq('id', id)
      if (error) throw error
    } catch (err) {
      console.error('Update quantity error', err)
      setError(err.message || 'Could not update quantity')
      setCart(prev)
    }
  }

  // Remove item
  async function removeItem(id) {
    const prev = [...cart]
    setCart(prev.filter(i => String(i.id) !== String(id)))
    try {
      const { error } = await supabase.from('cart').delete().eq('id', id)
      if (error) throw error
    } catch (err) {
      console.error('Remove item error', err)
      setError(err.message || 'Could not remove')
      setCart(prev)
    }
  }

  // Derived analytics
  const totalItems = cart.length
  const totalQuantity = cart.reduce((s, i) => s + (('quantity' in i) ? toNum(i.quantity) : 1), 0)
  const totalPrice = cart.reduce((s, i) => s + (toNum(i.price) * (('quantity' in i) ? toNum(i.quantity) : 1)), 0)
  const avgPrice = totalItems ? (totalPrice / totalItems).toFixed(2) : '0.00'

  // IMPORTANT MODIFICATION: show ALL top items (no slice)
  const topItems = [...cart].sort((a, b) => toNum(b.price) - toNum(a.price))
  const maxPrice = Math.max(...(topItems.map(i => toNum(i.price)) || [1]), 1)

  return (<>
    <Navebar/>
    <div className="p-6 my-[70px] max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Analytics Dashboard</h1>

      {loading && <p className="text-gray-500 mb-4">لوڈ ہو رہا ہے…</p>}
      {error && <p className="text-red-500 mb-4">Error: {error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-white rounded-2xl shadow">
          <p className="text-sm text-gray-500">Total Items</p>
          <p className="text-2xl font-semibold">{totalItems}</p>
        </div>

        <div className="p-4 bg-white rounded-2xl shadow">
          <p className="text-sm text-gray-500">Total Quantity</p>
          <p className="text-2xl font-semibold">{totalQuantity}</p>
        </div>

        <div className="p-4 bg-white rounded-2xl shadow">
          <p className="text-sm text-gray-500">Total Price</p>
          <p className="text-2xl font-semibold">Rs {totalPrice.toFixed(2)}</p>
        </div>

        <div className="p-4 bg-white rounded-2xl shadow">
          <p className="text-sm text-gray-500">Average Price</p>
          <p className="text-2xl font-semibold">Rs {avgPrice}</p>
        </div>
      </div>

      {/* MAIN: Top items now occupy full content area; Cart list removed per request */}
      <div className="bg-white rounded-2xl p-4 shadow">
        <h2 className="font-semibold mb-3">All Items by Price (Top → Low)</h2>
        <div className="space-y-4">
          {topItems.length === 0 && <p className="text-gray-500">No items to show</p>}

          {topItems.map(item => {
            const widthPct = maxPrice > 0 ? (toNum(item.price) / maxPrice) * 100 : 0
            return (
              <div key={item.id} className="flex items-center gap-4 p-3 border rounded-lg">
                <img src={item.image_url || '/placeholder.png'} alt={item.name} className="w-16 h-16 object-cover rounded-md border" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <p className="font-medium">{item.name}</p>
                    <p className="font-semibold">Rs {toNum(item.price).toFixed(2)}</p>
                  </div>

                  <div className="mt-2">
                    <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div style={{ width: `${widthPct}%` }} className="h-full rounded-full bg-indigo-500" />
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-sm text-gray-600">
                      <span>Stock: <strong className="text-indigo-600">{toNum(item.stock)}</strong></span>
                      <span>Quantity: <strong className="text-indigo-600">{('quantity' in item) ? toNum(item.quantity) : 1}</strong></span>
                    </div>
                  </div>
                </div>

                {/* actions kept small (optional). You can remove if you don't want actions visible */}
              
              </div>
            )
          })}
        </div>
      </div>
    </div>
 </> )
}

  

