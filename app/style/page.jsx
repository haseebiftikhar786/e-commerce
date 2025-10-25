'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from "motion/react"

export default function AnimatedText() {
  const [currentLine, setCurrentLine] = useState(0);
  const lines = [
       "Welcome to CRASY STORE :)",
    "YOU CAN GET ANY PRODUCT :)",
    "FASTEST DELIVERY IN THE WORLD :)",
    "BEST QUALITY PRODUCTS :)",
    "SHOP NOW AND ENJOY :)",
    "HAPPY SHOPPING!"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentLine(prev => (prev < lines.length - 1 ? prev + 1 : prev));
    }, 2000); // Increased from 1000ms to 2000ms (2 seconds)

    return () => clearInterval(timer);
  }, [lines.length]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-blue-200 mb-8">
          {lines.map((line, index) => (
            <div
              key={index}
              className={`transition-all duration-1000 transform ${
                index === currentLine
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-4'
              }`}
              style={{ 
                transitionDelay: `${index * 0.3}s`, // Increased from 0.1s to 0.3s
                position: 'relative',
                marginBottom: '1rem'
              }}
            >
              {line}
            </div>
          ))}
        </h1>
      <motion.div   whileHover={{ scale: 1.1 }}
         whileTap={{ scale: 0.8 }} >


       <Link
         className="mt-12 px-8 py-4 bg-white text-purple-950 rounded-full font-semibold text-lg hover:bg-purple-300 transition-colors duration-300" href="/products">Start Shopping!</Link>
     </motion.div>
      </div>
    </div>
  );
}