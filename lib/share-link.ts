import { VIA, viaOf } from "@/lib/visit-sources";

/**
 * Where a link can be posted. They are plain links that open the other site's own window, so
 * nothing of theirs runs here, and they learn nothing before someone chooses one. Each link ends with
 * where it was posted, for the count of where visits come from. Nothing in it says who posted it.
 */
export function sharePlaces(url: string, title: string): Array<{ name: string; href: string }> {
  const to = (address: string, fields: Record<string, string>) =>
    // A plus for a space is read as a plus in a mail or a message.
    `${address}?${new URLSearchParams(fields).toString().replaceAll("+", "%20")}`;
  const via = (name: string) => {
    const marked = new URL(url);
    marked.searchParams.set(VIA, viaOf(name));
    return marked.toString();
  };
  return [
    { name: "WhatsApp", href: to("https://wa.me/", { text: `${title} ${via("WhatsApp")}` }) },
    { name: "X", href: to("https://x.com/intent/post", { text: title, url: via("X") }) },
    {
      name: "Facebook",
      href: to("https://www.facebook.com/sharer/sharer.php", { u: via("Facebook") }),
    },
    { name: "Telegram", href: to("https://t.me/share/url", { url: via("Telegram"), text: title }) },
    { name: "Email", href: to("mailto:", { subject: title, body: via("Email") }) },
  ];
}
