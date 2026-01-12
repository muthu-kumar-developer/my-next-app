// app/projects/page.tsx
// "use client";
type Repo = {
  id: number;
  name: string;
  stargazers_count: number;
};

export default async function ProjectsPage() {
  const res = await fetch(
    "https://api.github.com/users/muthu/repos",
    {
      headers: {
        Accept: "application/vnd.github+json",
      },
      next: { revalidate: 3600 }, // ISR (1 hour)
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch repositories");
  }

  const repos: Repo[] = await res.json();

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">My Projects</h1>

      <ul className="space-y-2">
        {repos.map((repo) => (
          <li
            key={repo.id}
            className="border p-3 rounded-md flex justify-between"
          >
            <span>{repo.name}</span>
            <span>⭐ {repo.stargazers_count}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
