"use client"

import React from "react";
import Link from "next/link";



export default function OrderSuccess({ orderId }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-gray-50 p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-50 mx-auto">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="mt-6 text-2xl font-semibold text-gray-800">Congratulations!</h1>
        <p className="mt-2 text-gray-600">Your product has been successfully ordered.</p>

        {orderId && (
          <p className="mt-4 text-sm text-gray-500">Order ID: <span className="font-medium text-gray-700">{orderId}</span></p>
        )}

        <div className="mt-6 flex gap-3 justify-center">
          <Link href="/products" className="transform transition hover:-translate-y-0.5 inline-block">
            <button className="px-5 py-2 rounded-full bg-green-600 text-white font-medium shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-200">
              Continue Shopping
          </button>
          </Link>

            
        </div>

        <p className="mt-6 text-xs text-gray-400">You will receive a confirmation email shortly.</p>
      </div>
    </main>
  );
}
