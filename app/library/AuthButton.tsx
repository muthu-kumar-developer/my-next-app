import { signIn, signOut, auth } from "@/auth";

export default async function AuthButton() {
  // 1. Check if the user is logged in
  const session = await auth();

  // 2. If NOT logged in, show "Sign In"
  if (!session?.user) {
    return (
      <form
        action={async () => {
          "use server";
          await signIn("github");
        }}
      >
        <button className="bg-black text-white px-4 py-2 rounded font-bold hover:bg-gray-800 transition">
          Sign In with GitHub
        </button>
      </form>
    );
  }

  // 3. If Logged In, show User Info + "Sign Out"
  return (
    <div className="flex items-center gap-4">
      {session.user.image && (
        <img
          src={session.user.image}
          alt="User Avatar"
          className="w-10 h-10 rounded-full border border-gray-300"
        />
      )}
      <div className="flex flex-col">
        <span className="text-sm font-bold">{session.user.name}</span>
        <span className="text-xs text-gray-500">{session.user.email}</span>
      </div>
      
      <form
        action={async () => {
          "use server";
          await signOut();
        }}
      >
        <button className="text-red-500 text-sm hover:underline font-semibold">
          Sign Out
        </button>
      </form>
    </div>
  );
}