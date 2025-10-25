'use client'
import React from 'react'
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import Link from "next/link"
import Navebar from "@/app/navebar/nave"
import { motion } from "framer-motion"
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function Car() {
  const [cart, setCart] = useState([])
  const [loadingIds, setLoadingIds] = useState([]) // to disable buttons per-item while waiting
  const router = useRouter()

  // Calculate total price
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) 


  useEffect(() => {
    const fetchCart = async () => {
      let { data, error } = await supabase
        .from("cart")
        .select("*")

      if (error) {
        console.error(error)
      } else {
        setCart(data || [])
      }
    }

    fetchCart()
  }, [])

  // helper to toggle per-item loading state
  const setItemLoading = (id, on) => {
    setLoadingIds(prev => on ? [...prev, id] : prev.filter(x => x !== id))
  }

  // Remove item
  const handleRemove = async (id) => {
    // optimistic UI: remove locally first
    const prev = [...cart]
    setCart(prev.filter(i => i.id !== id))
    setItemLoading(id, true)

    const { error } = await supabase
      .from('cart')
      .delete()
      .eq('id', id)

    setItemLoading(id, false)
    if (error) {
      console.error('Failed to remove:', error)
      // revert on error
      setCart(prev)
     toast.error('کوئی مسئلہ آیا — دوبارہ کوشش کریں۔')
    }
  }

  // Change quantity to newQty (>=1)
  const handleSetQuantity = async (id, newQty) => {
    if (newQty < 1) return
    const prev = [...cart]
    // optimistic update
    setCart(prev.map(it => it.id === id ? { ...it, quantity: newQty } : it))
    setItemLoading(id, true)

    const { error } = await supabase
      .from('cart')
      .update({ quantity: newQty })
      .eq('id', id)

    setItemLoading(id, false)
    if (error) {
      console.error('Failed to update quantity:', error)
      setCart(prev) // revert
     toast.error('کوئی مسئلہ آیا — مقدار محفوظ نہیں ہوئی۔')
    }
  }

  const handleIncrease = (id) => {
    const item = cart.find(i => i.id === id)
    if (!item) return
    // Optional: check stock limit if you want:
    if (item.stock !== null && typeof item.stock !== 'undefined' && item.quantity >= item.stock) {
    toast.error("Sorry! You've reached the maximum stock limit for this item.")
      return
    }
    handleSetQuantity(id, Number(item.quantity) + 1)
  }

  const handleDecrease = (id) => {
    const item = cart.find(i => i.id === id)
    if (!item) return
    // prevent going below 1 — if you want 0 to remove, change logic
    if (item.quantity <= 1) {
      // ask user if they want to remove instead
      if (confirm('Do you want to remove this item from the cart?')){
        handleRemove(id)
      }
      return
    }
    handleSetQuantity(id, Number(item.quantity) - 1)
  }

  const isLoading = (id) => loadingIds.includes(id)

  if (cart.length === 0) {
    return (
      <>
        <Navebar />
        <div className='my-[80px]'>
          <h1 className="text-3xl font-bold mb-6 text-center mt-6">Your Cart</h1>
          <p className="text-center text-gray-500">Your cart is empty!</p>
        </div>
      </>
    );
  } 
 
 



  return (
    <>
      <Navebar/>
      <div className='my-[80px]'>
        <h1 className="text-3xl font-bold mb-6 text-center mt-6">Your Cart</h1>
        

        {cart.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 bg-white shadow-md rounded-2xl p-4 mb-4 hover:shadow-lg transition"
          >
            <img
              src={item.image_url}
              alt={item.name}
              className="w-20 h-20 object-cover rounded-xl border"
            />

            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-800">{item.name}</h2>
              <p className="text-gray-600">Price: <span className="font-bold text-indigo-600">Rs {item.price}</span></p>
              <p className="text-gray-600">STOCK: <span className="font-bold text-indigo-600">{item.stock}</span></p>

              {/* Quantity controls */}
              <div className="mt-2 inline-flex items-center gap-2">
                <button
                  onClick={() => handleDecrease(item.id)}
                  disabled={isLoading(item.id)}
                  className="px-3 py-1 rounded-lg border disabled:opacity-50"
                >-</button>

                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    if (!Number.isNaN(val) && val >= 1) {
                      handleSetQuantity(item.id, val)
                    }
                  }}
                  className="w-16 text-center border rounded-md p-1"
                  min={1}
                />

                <button
                  onClick={() => handleIncrease(item.id)}
                  disabled={isLoading(item.id)}
                  className="px-3 py-1 rounded-lg border disabled:opacity-50"
                >+</button>
              </div>

               <p className="text-gray-600">Total Price: <span className="font-bold text-indigo-600">Rs</span></p>

            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleRemove(item.id)}
                disabled={isLoading(item.id)}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition disabled:opacity-50"
              >
                {isLoading(item.id) ? 'Processing...' : 'Remove'}
              </button>

              <Link 
             href={`/product/${item.product_id || item.id}`} 
            className="text-sm text-indigo-600 underline"
              >
              View
              </Link>

            </div>
          </div>
        ))}
        <div className='className="fixed bottom-0 left-0 w-full bg-white shadow-inner p-4 flex justify-center'>     <p className="
  relative inline-flex items-center px-6 py-3 ml-7
  text-white font-semibold text-lg
  bg-gradient-to-r from-green-500 to-green-600
  rounded-xl shadow-lg
  transform transition-all duration-300
  hover:scale-105 hover:from-green-600 hover:to-green-700
  focus:outline-none focus:ring-4 focus:ring-green-300
  overflow-hidden
  group
">
  <span className="mr-2">Total price : {total}</span>
  
</p>
      <Link href="/co"> <button  className="
  relative inline-flex items-center px-6 py-3 ml-[140vh] mt-4
  text-white font-semibold text-lg
  bg-gradient-to-r from-red-500 to-red-600
  rounded-xl shadow-lg
  transform transition-all duration-300
  hover:scale-105 hover:from-green-600 hover:to-green-700
  focus:outline-none focus:ring-4 focus:ring-red-300
  overflow-hidden
  group
">
  <span className="mr-2">Confirm Delivery</span>
  <svg 
    className="w-5 h-5 transform translate-x-0 group-hover:translate-x-2 transition-transform duration-300" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    viewBox="0 0 24 24" 
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
  </svg>
</button></Link> 

        </div>
        </div>
<div className="mt-12 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-t-3xl shadow-2xl p-8 text-center text-white"> 
  <h2 className="text-2xl font-bold mb-2">Thanks for Shopping!</h2>
     <p className="text-sm opacity-90">Your items will be delivered soon 🚚</p> 
</div>
      
    </>
  )
}
