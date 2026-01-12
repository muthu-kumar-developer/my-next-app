'use client';

import Link from "next/link";
import { useState } from "react";

export default function project() {
  const [count,setCount]=useState(0)

    return (
    <>
      <h1>About Page</h1>
      <Link href="/">
      <button className="border rounded-2xl border-white py-4 px-5 font-bold text-xl cursor-pointer"onClick={()=>setCount(count+1)}>
Click
      </button>
      <p>
        {count}
      </p>
      </Link>
    </>
  );
}
