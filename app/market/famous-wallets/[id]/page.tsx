import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpenToAll } from "@/components/SignIn";
import { readFamousOwner } from "@/lib/famous";
import { famousOwner } from "@/lib/famous-list";
import { firstLook } from "@/lib/first-look";
import { describePage, getTr } from "@/lib/language-server";
import { FamousOwnerView } from "./view";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const owner = famousOwner((await params).id);
  if (!owner) return {};
  const tr = await getTr();
  return describePage({
    path: `/market/famous-wallets/${owner.id}`,
    title: tr("{0}: crypto wallets and big moves", owner.name),
    description: tr(
      "What the known crypto wallets of {0} hold right now, coin by coin, and when a lot of it moves.",
      owner.name
    ),
  });
}

export default async function FamousOwnerPage({ params }: Props) {
  const { id } = await params;
  if (!famousOwner(id)) notFound();
  const known = await firstLook([
    { key: [`/api/famous/${id}`], read: async () => ({ data: await readFamousOwner(id) }) },
  ]);
  return (
    <OpenToAll known={known}>
      <FamousOwnerView id={id} />
    </OpenToAll>
  );
}
