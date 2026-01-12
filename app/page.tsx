import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex text-white min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <div className="text-4xl font-bold">Welcome to next js</div>
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />

      <div>
        <Link href="/library">
        <button className="py-4 cursor-pointer active:bg-gray-500 px-12 border border-2 border-white rounded-2xl ">
Click To Next 
        </button>
        </Link>
      </div>
      </main>
    </div>
  );
}
