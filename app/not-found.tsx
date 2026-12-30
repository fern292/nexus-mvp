import { getTr } from "@/lib/language-server";
import Link from "next/link";
import { cardClass, primaryButton } from "@/components/styles";

export default async function NotFound() {
  const tr = await getTr();
  return (
    <div className={`${cardClass} mx-auto mt-6 max-w-md space-y-4 p-8 text-center`}>
      <h1 className="text-xl font-semibold">{tr("This page doesn't exist")}</h1>
      <p className="text-mute">{tr("The address may be mistyped, or the page has moved.")}</p>
      <Link href="/" className={primaryButton}>
        {tr("Go to Folioheron")}
      </Link>
    </div>
  );
}
