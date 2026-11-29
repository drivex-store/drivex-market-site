// Variable Mapping: e -> title, t -> steps

// NOTE: module id: 430550
export function AuthStatusSteps({ title, steps = [] }) {
  return (
    <div className="flex flex-col gap-16 border border-foreground/15 bg-surface p-24">
      {title && <p className="text-mono-sm text-foreground">{title}</p>}
      <ol className="text-body-sm flex flex-col gap-8 text-foreground-reading">
        {steps.map((step, index) => (
          <li key={index} className="flex items-start gap-10">
            <span className="text-mono-sm flex size-20 shrink-0 items-center justify-center bg-foreground/10 text-foreground">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
