'use client'
import React from 'react'

export default function anlys() {

const [cart, setCart] = useState([])

useEffect(() => {
  const fetchCart = async () => {
    let { data, error } = await supabase
      .from("cart")
      .select("*")

    if (error) {
      console.error(error)
    } else {
      setCart(data)
    }
  }

  fetchCart()
}, [])


  return (<>
  </>)}
  