/**
 * Where a link can be posted. They are plain links that open the other site's own window, so
 * nothing of theirs runs here, and they learn nothing before someone chooses one.
 */
export function sharePlaces(url: string, title: string): Array<{ name: string; href: string }> {
  const to = (address: string, fields: Record<string, string>) =>
    // A plus for a space is read as a plus in a mail or a message.
    `${address}?${new URLSearchParams(fields).toString().replaceAll("+", "%20")}`;
  return [
    { name: "WhatsApp", href: to("https://wa.me/", { text: `${title} ${url}` }) },
    { name: "X", href: to("https://x.com/intent/post", { text: title, url }) },
    { name: "Facebook", href: to("https://www.facebook.com/sharer/sharer.php", { u: url }) },
    { name: "Telegram", href: to("https://t.me/share/url", { url, text: title }) },
    { name: "Email", href: to("mailto:", { subject: title, body: url }) },
  ];
}
