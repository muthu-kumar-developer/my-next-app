"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState } from "react-dom";
import { useFormStatus } from "react-dom";
import { CreatePost } from "./action";

type PostOptimistic = {
  id: number;
  title: string;
  body: string;
  likes: any[];
};

export type State = {
  message: string;
  errors: {
    title?: string;
    body?: string;
  };
};

export default function CreatePostForm({
  onAddOptimistic,
}: {
  onAddOptimistic: (post: PostOptimistic) => void;
}) {
  const initialState: State = {
    message: "",
    errors: {},
  };
  // Wrap CreatePost so useActionState gets a function with (prevState, formData)
  const action: (state: State, formData: FormData) => Promise<State> = async (
    prevState,
    formData,
  ) => {
    const title = String(formData.get("title") ?? "");
    const body = String(formData.get("body") ?? "");

    // optimistic update
    onAddOptimistic({
      id: Math.random(),
      title,
      body,
      likes: [],
    });

    return await CreatePost(prevState, formData);
  };

  const [state, formAction] = useFormState(action, initialState);

  const formRef = useRef<HTMLFormElement>(null);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (state.message) {
      setShowToast(true);
      const timer = setTimeout(() => setShowToast(false), 3000);
      if (state.message === "Success") {
        formRef.current?.reset();
      }
      return () => clearTimeout(timer);
    }
  }, [state.message]);

  return (
    <div className="relative">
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
        action={formAction}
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
          {state.errors.title && (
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
          {state.errors.body && (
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
