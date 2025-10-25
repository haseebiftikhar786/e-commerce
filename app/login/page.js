"use client"
import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState("")
  const router = useRouter()

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Get the current session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError) throw sessionError

        if (session?.user) {
          const userEmail = session.user.email
          if (userEmail === "codinglife786@gmail.com") {
            return router.replace("/admin/manage-products")
          } else {
            return router.replace("/products")
          }
        }
      } catch (error) {
        console.error("Session initialization error:", error.message)
      } finally {
        // Only set loading to false if we're not redirecting
        setLoading(false)
      }
    }

    // Initialize auth state
    initializeAuth()

    // Set up auth state change listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN') {
        if (session?.user?.email === "codinglife786@gmail.com") {
          router.replace("/admin/manage-products")
        } else {
          router.replace("/products")
        }
      } else if (event === 'SIGNED_OUT') {
        // Clear form data on sign out
        setEmail("")
        setPassword("")
        setMsg("")
      }
    })

    // Cleanup subscription
    return () => {
      subscription?.unsubscribe()
    }
  }, [router])

  const handleLogin = async (e) => {
    e.preventDefault()
    
    const trimmedEmail = email.trim()
    const trimmedPassword = password.trim()

    if (!trimmedEmail || !trimmedPassword) {
      setMsg("Please enter both email and password")
      return
    }

    try {
      setMsg("")
      setLoading(true)

      // Sign out any existing session first
      await supabase.auth.signOut()
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: trimmedPassword,
        options: {
          persistSession: true
        }
      })
      
      if (error) throw error

      // Success - the auth state change listener will handle the redirect
      setEmail("")
      setPassword("")
      setMsg("")

    } catch (error) {
      console.error("Login error:", error)
      if (error.message?.toLowerCase().includes("email not confirmed")) {
        setMsg("Please verify your email first, then try logging in.")
      } else if (error.message?.toLowerCase().includes("invalid login credentials")) {
        setMsg("Invalid email or password. Please try again.")
      } else {
        setMsg("An error occurred. Please check your connection and try again.")
      }
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow">
        <h1 className="text-2xl font-bold text-center mb-6">Login</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
              className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
          {msg && <p className="text-center text-sm text-red-600">{msg}</p>}
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Don't have an account? <Link href="/singup" className="text-blue-600 hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  )
}
