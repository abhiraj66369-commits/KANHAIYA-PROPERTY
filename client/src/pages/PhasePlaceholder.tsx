interface PhasePlaceholderProps {
  title: string;
  description: string;
  phase: string;
}

export function PhasePlaceholder({ title, description, phase }: PhasePlaceholderProps) {
  return (
    <div className="container py-12">
      <div className="card p-10 text-center">
        <h1 className="text-2xl font-bold text-ink-900">{title}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">{description}</p>
        <span className="badge-review mt-4 inline-flex">Ships in {phase}</span>
      </div>
    </div>
  );
}
