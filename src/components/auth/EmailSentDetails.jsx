// Variable Mapping: e -> to, t -> subject, n -> from

// NOTE: module id: 430550
export function EmailSentDetails({ to, subject, from = 'julian@annnimate.com' }) {
  return (
    <div className="flex flex-col gap-8 border border-foreground/15 bg-surface p-16">
      <p className="text-mono-sm text-foreground">
        {'Sent to '}
        {to || 'your inbox'}
      </p>
      <p className="text-body-sm text-foreground-reading">
        {'Subject '}
        <span className="text-foreground">{'“'}{subject}{'”'}</span>
        {' from '}
        {from}
        {'. Not there in a minute? Check spam or promotions.'}
      </p>
    </div>
  );
}
