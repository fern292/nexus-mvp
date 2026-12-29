import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpenToAll } from "@/components/SignIn";
import { famousOwner } from "@/lib/famous-list";
import { FamousOwnerView } from "./view";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: famousOwner((await params).id)?.name };
}

export default async function FamousOwnerPage({ params }: Props) {
  const { id } = await params;
  if (!famousOwner(id)) notFound();
  return (
    <OpenToAll>
      <FamousOwnerView id={id} />
    </OpenToAll>
  );
}
