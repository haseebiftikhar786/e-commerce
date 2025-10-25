"use client"
import { useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"

export default function SignupPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState("")
  const router = useRouter()

  const handleSignup = async () => {
    setMsg("")
    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      // اگر آپ چاہیں تو confirm کے بعد اسی سائٹ پر واپس لانے کیلئے:
      options: { emailRedirectTo: typeof window !== "undefined" ? `${location.origin}/login` : undefined }
    })
    setLoading(false)

    if (error) {
      setMsg(error.message)
      console.error(error)
      return
    }

    // اگر user پہلے سے register تھا تو identities empty آتی ہے
    if (data.user?.identities?.length === 0) {
      setMsg("This email is already registered. Please log in.")
      return
    }

    // عام طور پر email confirm آن ہو تو session نہیں بنتا
    if (!data.session) {
      setMsg("Signup successful ✅. Please check your email to verify, then log in.")
      // چاہیں تو 2s بعد login پر لے جائیں:
      // setTimeout(() => router.push("/login"), 2000)
      return
    }

    // اگر confirmation off ہے تو فوراً login ہو سکتا ہے
    router.replace("/login")
  }

  return (
    <>
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow">
        <h1 className="text-2xl font-bold text-center mb-6">Signup</h1>
        <input
          type="email"
          placeholder="Enter your email (Gmail allowed)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border rounded-lg px-4 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <input
          type="password"
          placeholder="Create a password (min 8 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border rounded-lg px-4 py-2 mb-6 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <button
          onClick={handleSignup}
          disabled={loading}
          className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Signup"}
        </button>
        {msg && <p className="mt-4 text-center text-sm text-red-600">{msg}</p>}
      </div>
    </div>
  </>
  )
}
