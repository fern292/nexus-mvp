import Link from "next/link";
import { cardClass, primaryButton } from "@/components/ui";

export default function NotFound() {
  return (
    <div className={`${cardClass} mx-auto mt-6 max-w-md space-y-4 p-8 text-center`}>
      <h1 className="text-xl font-semibold">This page doesn&apos;t exist</h1>
      <p className="text-mute">The address may be mistyped, or the page has moved.</p>
      <Link href="/" className={primaryButton}>
        Go to Nexus
      </Link>
    </div>
  );
}
