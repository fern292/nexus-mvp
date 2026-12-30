import { Icon, type IconName } from "@/components/icons";
import { cardClass } from "@/components/styles";

/** One part of a page that explains something in plain words and a larger size. */
export function PlainSection({
  id,
  icon,
  title,
  children,
}: {
  id: string;
  icon: IconName;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${cardClass} p-5 sm:p-8`}>
      <h2 id={`${id}-title`} className="mb-4 flex items-center gap-3 text-2xl font-medium">
        <Icon name={icon} className="h-7 w-7 text-accent" />
        {title}
      </h2>
      {children}
    </section>
  );
}

export function PlainList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc space-y-3 pl-6 text-soft marker:text-accent">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
