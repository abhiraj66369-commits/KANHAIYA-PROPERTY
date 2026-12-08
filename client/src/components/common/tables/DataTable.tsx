import type { ReactNode } from "react";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
}

export function DataTable<T>({ columns, rows, rowKey, emptyMessage = "No records found." }: DataTableProps<T>) {
  if (rows.length === 0) {
    return <p className="py-10 text-center text-sm text-ink-600">{emptyMessage}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border-200 text-xs font-semibold uppercase tracking-wide text-ink-600">
            {columns.map((col) => (
              <th key={col.key} className="whitespace-nowrap py-3 pr-6">{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-200">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="hover:bg-surface-50">
              {columns.map((col) => (
                <td key={col.key} className={`py-3.5 pr-6 ${col.className ?? ""}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
