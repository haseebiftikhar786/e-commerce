"use client"
import React from 'react'
import {motion} from "motion/react"
function test() {
  return (
    <div> 
        <motion.h1  animate={{ x:200}} transition={{duration:2}}
        className='text-4xl text-shadow-amber-500 top-8 text-blue-600'>hy how are you</motion.h1>
        </div>
  )
}

export default test