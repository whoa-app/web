/** The words under a surprise. */
export function Say({ title, sub, children }: { title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="say">
      <p className="say-title">{title}</p>
      {sub && <p className="say-sub">{sub}</p>}
      {children && <div className="mt-4 flex justify-center gap-2">{children}</div>}
    </div>
  );
}
