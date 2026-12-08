import { NotificationBell } from "../navbar/NotificationBell";

interface AdminTopbarProps {
  title: string;
}

export function AdminTopbar({ title }: AdminTopbarProps) {
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="flex items-center justify-between border-b border-border-200 bg-surface-0 px-8 py-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">{title}</h1>
        <p className="text-sm text-ink-600">{today}</p>
      </div>
      <NotificationBell />
    </header>
  );
}
