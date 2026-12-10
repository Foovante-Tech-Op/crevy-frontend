import { redirect } from "next/navigation";

export default async function LegacyProjectDetailPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  if (id) redirect(`/marketplace/detail?id=${encodeURIComponent(id)}`);
  redirect("/marketplace");
}
