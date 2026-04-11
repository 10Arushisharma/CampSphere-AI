export default function SkillBadge({ skill, removable, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
      {skill}
      {removable && (
        <button onClick={() => onRemove?.(skill)} className="ml-1 hover:text-destructive">×</button>
      )}
    </span>
  );
}