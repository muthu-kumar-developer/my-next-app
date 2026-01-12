"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { CreatePost } from "./action";

export default function CreatePostForm({
  onAddOptimistic,
}: {
  onAddOptimistic: (post: any) => void;
}) {
  const initialState = {
    message: "",
    errors: {},
  };

  const [state, formAction] = useActionState(CreatePost, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    // 1. If Server says "Success" OR "Error", we want to show the toast
    if (state.message) {
      setShowToast(true);

      // Auto-hide after 3 seconds
      const timer = setTimeout(() => setShowToast(false), 3000);

      // If Success, clear the form!
      if (state.message === "Success") {
        formRef.current?.reset();
      }

      return () => clearTimeout(timer);
    }
  }, [state]);

  const handleSubmit = (formData: FormData) => {
    onAddOptimistic({
      id: Math.random(),
      title: formData.get("title"),
      body: formData.get("body"),
      likes: [],
    });
    formAction(formData);
  };

  return (
    <div className="relative">
      {/* 2. Dynamic Toast: Green for Success, Red for Error */}
      {showToast && (
        <div
          className={`fixed bottom-10 right-10 px-6 py-3 rounded-lg shadow-xl animate-bounce text-white ${
            state.message === "Success" ? "bg-green-500" : "bg-red-600"
          }`}
        >
          {state.message === "Success"
            ? "✅ Post Created Successfully!"
            : `⚠️ ${state.message}`}
        </div>
      )}

      <form
        ref={formRef}
        action={handleSubmit}
        className="flex flex-col gap-4 w-1/2 mb-10"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="title" className="text-sm font-semibold">
            Title
          </label>
          <input
            type="text"
            name="title"
            id="title"
            className="border border-slate-300 rounded px-2 py-1"
          />
          {state?.errors?.title && (
            <p className="text-red-500 text-sm">{state.errors.title}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="body" className="text-sm font-semibold">
            Content
          </label>
          <textarea
            name="body"
            id="body"
            className="border border-slate-300 rounded px-2 py-1"
          />
          {state?.errors?.body && (
            <p className="text-red-500 text-sm">{state.errors.body}</p>
          )}
        </div>

        <SubmitButton />
      </form>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-blue-500 text-white font-semibold py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
    >
      {pending ? "Saving..." : "Create Post"}
    </button>
  );
}
