
interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description: string;
  centered?: boolean;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: SectionHeadingProps) {
  return (
    <div
      className={`section-heading ${
        centered ? "mx-auto text-center" : ""
      }`}
    >
      {eyebrow && (
        <p className="mb-3 text-sm font-bold uppercase tracking-wider text-[var(--primary)]">
          {eyebrow}
        </p>
      )}

      <h2 className="section-title">{title}</h2>

      <p className="section-description">{description}</p>
    </div>
  );
}
