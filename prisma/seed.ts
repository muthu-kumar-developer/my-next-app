import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.create({
    data: {
      email: "seed@example.com",
      name: "Seed User",
    },
  });

  await prisma.post.create({
    data: {
      title: "Seeded from JS",
      body: "Works fine!",
      authorId: user.id,
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch((err) => {
    console.error(err);
    prisma.$disconnect();
  });
