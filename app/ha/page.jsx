'use client'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'

export default function DeliveryFormPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)

  // form state
  const [form, setForm] = useState({
    full_name: '',
    father_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    postal_code: '',
    country: '',
    notes: '',
  })

  // get logged-in user on mount
  useEffect(() => {
    const getUser = async () => {
      const { data, error } = await supabase.auth.getUser()
      if (error) {
        console.error('Auth error:', error)
        toast.error('لاگ ان ضروری ہے۔')
        // آپ چاہیں تو ری ڈائریکٹ کر دیں:
        // router.push('/login')
        return
      }
      setUser(data.user)
    }
    getUser()
  }, [])

  // handle input change
  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  // submit handler
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      toast.error('پہلے لاگ ان کریں۔')
      return
    }

    // basic validation (آپ اپنی مرضی کے حساب سے بڑھا سکتے ہیں)
    if (!form.full_name.trim() || !form.phone.trim() || !form.address_line1.trim()) {
      toast.error('براہِ کرم نام، فون اور ایڈریس درج کریں۔')
      return
    }

    setLoading(true)

    const payload = {
      user_id: user.id,
      full_name: form.full_name.trim(),
      father_name: form.father_name.trim(),
      phone: form.phone.trim(),
      address_line1: form.address_line1.trim(),
      address_line2: form.address_line2.trim(),
      city: form.city.trim(),
      postal_code: form.postal_code.trim(),
      country: form.country.trim(),
      notes: form.notes.trim(),
      created_at: new Date().toISOString(),
    }

    const { data, error } = await supabase
      .from('deliveries') // <-- اپنا ٹیبل نام اگر مختلف ہو تو بدل دیں
      .insert([payload])

    setLoading(false)

    if (error) {
      console.error('Insert error:', error)
      toast.error('ڈیٹا محفوظ نہیں ہوا — دوبارہ کوشش کریں۔')
      return
    }

    toast.success('پتہ محفوظ ہو گیا!')

    // اختیاری: اگلے پیج پر بھیجیں (مثلاً checkout)
    // router.push('/checkout')

    // یا فارم صاف کریں:
    setForm({
      full_name: '',
      father_name: '',
      phone: '',
      address_line1: '',
      address_line2: '',
      city: '',
      postal_code: '',
      country: '',
      notes: '',
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white shadow-md rounded-2xl p-6">
        <h1 className="text-2xl font-semibold mb-4">Delivery Information</h1>
        <p className="text-sm text-gray-500 mb-6">Please enter your deatial for the oder</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="Full name"
              required
              className="w-full border rounded-lg p-2"
            />
            <input
              name="father_name"
              value={form.father_name}
              onChange={handleChange}
              placeholder="Father's name"
              className="w-full border rounded-lg p-2"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              name="phone"
              type="text"
              
              value={form.phone}
              onChange={handleChange}
              placeholder="Phone number"
              required
               minlength="11"  maxlength="11" 
              className="w-full border rounded-lg p-2"
            />
            <input
              name="postal_code"
              value={form.postal_code}
              onChange={handleChange}
              placeholder="Postal / ZIP code"
              className="w-full border rounded-lg p-2"
            />
          </div>

          <input
            name="address_line1"
            value={form.address_line1}
            onChange={handleChange}
            placeholder="Address line 1 (street, house no.)"
            required
            className="w-full border rounded-lg p-2"
          />
          <input
            name="address_line2"
            value={form.address_line2}
            onChange={handleChange}
            placeholder="Address line 2 (optional)"
            className="w-full border rounded-lg p-2"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              required
              placeholder="City"
              className="w-full border rounded-lg p-2"
            />
            <input
              name="country"
              value={form.country}
              onChange={handleChange}
              placeholder="Country"
              className="w-full border rounded-lg p-2"
            />
          </div>

          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Delivery instructions (optional)"
            className="w-full border rounded-lg p-2 h-24"
          />

          <div className="flex items-center justify-between gap-4">
            <button
              type="submit"
              disabled={loading}
              className={`px-5 py-2 rounded-lg text-white ${loading ? 'bg-gray-400' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
              {loading ? 'Saving...' : 'Save Address'}
            </button>

            <button
              type="button"
              onClick={() => router.push('/po')}
              className="px-4 py-2 rounded-lg border"
            >
              Back to Profile
            </button> 
          </div>
        </form>
      </div>
    </div>
  )
}
