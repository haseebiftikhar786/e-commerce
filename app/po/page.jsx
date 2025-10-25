"use client"
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Navebar from "@/app/navebar/nave"
export default function ProfileHeader() {
  const [image, setImage] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    // load saved image from localStorage
    const saved = localStorage.getItem("profileImage");
    if (saved) setImage(saved);
  }, []);

  function chooseFile() {
    fileRef.current?.click();
  }

  function saveImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result);
      localStorage.setItem("profileImage", reader.result);
    };
    reader.readAsDataURL(file);
  }

  function removeImage() {
    localStorage.removeItem("profileImage");
    setImage(null);
  }

  return (<>
     <Navebar/>
    <div className=" bg-gray-100">
      {/* header / cover */}
      <div className="h-44 bg-violet-200 flex items-end justify-center relative">
        {/* optional small text in header */}
      </div>

      {/* profile circle - centered and overlapping header */}
      <div className="flex justify-center">
        <div className="relative -mt-16"> {/* negative margin to overlap */}
          <div className="w-40 h-40 rounded-full bg-white p-1 shadow-2xl flex items-center justify-center">
            {/* white ring + shadow */}
            <div className="w-full h-full rounded-full overflow-hidden bg-gray-100">
              {image ? (
                <img
                  src={image}
                  alt="profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  No Image
                </div>
              )}
            </div>
          </div>

          {/* small camera button bottom-right */}
          <button
            onClick={chooseFile}
            className="absolute -right-2 -bottom-2 bg-white rounded-full p-2 shadow-md border border-gray-200"
            title="Change photo"
          >
            📷
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={saveImage}
          />
        </div>
      </div>

      {/* simple info + actions */}
      <div className="mt-3 text-center">
        <h2 className="text-2xl font-semibold text-gray-800">Haseeb Iftikhar</h2>
        

        <div className="mt-1 flex justify-center gap-3">
          <button
            onClick={removeImage}
            className="px-4 py-2 rounded-full bg-gray-100 text-sm text-gray-700 border border-gray-200"
          >
            Remove
          </button>
        </div>
      </div>
       <div>
     <Link href="/ha">  <h1 className="text-[20px] font-semibold text-gray-800">Plase enter your deatial :</h1></Link>
    </div>
       <div className="mt-12 bg-gradient-to-r py-[80px] from-indigo-500 via-purple-500 to-pink-500 
  rounded-t-3xl shadow-2xl p-8 text-center text-white">
  <h2 className="text-2xl font-bold mb-2">Thanks for deatials!</h2>
  <p className="text-sm opacity-90">Email : google@gmail.com</p>
   <p className="text-sm opacity-90"> phone :0312-133313-32</p>
    <p className="text-sm opacity-90">we will me soon again!</p>
     <p className="text-sm opacity-90">:)</p>
</div>
</div>

   
  </>);
}
