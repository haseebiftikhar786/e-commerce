"use client"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import Link from "next/link"
import Navebar from "@/app/navebar/nave"
import { motion } from "framer-motion"
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
export default function ProductsPage() {
  const router = useRouter()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [userEmail, setUserEmail] = useState(null)
  const [userId, setUserId] = useState(null)
  const [addingToCart, setAddingToCart] = useState(null) // To track which product is being added

  // Function to handle adding product to cart
const cart_fun = async (product) => {
  setAddingToCart(product.id);

  // 1) ensure user is logged in
  if (!userId) {
    toast.error('Please log in first');
    setAddingToCart(null);
    return;
  }

  try {
    const { data, error } = await supabase
      .from('cart')
      .insert([
        {
          user_id: userId,
          product_id: product.id,
          stock: product.stock|| 1,
          price: product.price,
          name: product.name,
          image_url: product.image_url || null,
          quantity: 1 
        }
      ]);

    // 2) check supabase returned error
    if (error) {
      console.error('Supabase insert error:', error);
      toast.error('Failed to add to cart: ' + (error.message || JSON.stringify(error)));
    } else {
      console.log('Insert success:', data);
      toast.success(product.name + ' added to cart');
    }
  } catch (err) {
    // 3) unexpected exceptions
    console.error('Unexpected error:', err);
    toast.error('Unexpected error. Check console.');
  } finally {
    setAddingToCart(null);
      setLoading(false);
    
  }
};



  // Get user session
  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUserEmail(session?.user?.email || null)
      setUserId(session?.user?.id || null)
    }
    getSession()
  }, [])
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Fetch products with categories
        const { data: products, error } = await supabase
          .from("products")
          .select(`
            *,
            categories (
              name
            )
          `)
          .order('created_at', { ascending: false });

        if (error) throw error;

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

              console.log('Product:', product.name);
              console.log('Stored filename:', product.image_url);
              console.log('Signed URL:', data?.signedUrl);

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

        setProducts(productsWithUrls);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };

    fetchProducts();
  }, []);

  return (<>
    <Navebar/>
    
    <div className="">
      {userEmail === "codinglife786@gmail.com" ? (
        <Link 
          className="bg-red-900 fixed z-10 m-3 text-white px-4 py-2 my-[650px] rounded-lg hover:bg-red-700 transition" 
          href="/admin/manage-products"
        >
          Admin Panel
        </Link>
      ) : null}
    </div>
    <div className="grid grid-cols-3  gap-4 p-4">
      {products.map((p) => (
        <div key={p.id} className="border bg-[#d7d7d7]  w-full p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
          <div className="relative w-ful  h-96 mb-4">
            {p.image_url ? (
              <>
                <img
                  src={p.image_url}
                  alt={p.name}
                  className="hy"
                  onError={(e) => {
                    console.error('Image failed to load:', {
                      productName: p.name,
                      url: p.image_url
                    });
                    e.target.onerror = null;
                    e.target.src = '/placeholder.png';
                  }}
                />
              </>
            ) : (
              <div className="w-full h-full bg-[#0A17AE] flex items-center justify-center rounded-md">
                <span className="text-gray-400">No image</span>
              </div>
            )}
          </div>
          <h2 className="text-lg font-bold text-gray-800 mb-2">{p.name}</h2>
          {p.categories && (
            <span className="inline-block bg-gray-200 text-gray-600 text-[16px] px-2 py-1 rounded-full mb-2">
              {p.categories.name}
            </span>
          )}
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{p.description}</p>
          <div className="flex items-center justify-between">
            <p className="text-green-600 font-bold text-lg">Rs. {p.price}</p>
           <motion.span whileHover={{ scale: 1.08}} whileTap={{ scale: 0.8 }}>
          <button className="bg-blue-600 hover:bg-blue-800 text-white px-4 py-2 rounded-md text-sm transition-colors"
          onClick={() => cart_fun(p)}
          
          >Add to Cart
          </button>
          </motion.span>
          </div>
        </div>
      ))}
    </div> </>)
}
