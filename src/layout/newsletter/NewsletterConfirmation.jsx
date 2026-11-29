'use client';

// Variable Mapping: e -> email, o -> wantsPack, i -> source, c -> onChangeAddress, u -> inbox
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import { logger } from '@/lib/utils/logger'; // NOTE: module id: 943348
import { confirmationSender, inboxFor } from '@/lib/newsletter/inboxFor'; // NOTE: module id: 987025
import { EmailSentDetails } from '@/components/auth/EmailSentDetails'; // NOTE: module id: 430550

// NOTE: module id: 987025
export { inboxFor } from '@/lib/newsletter/inboxFor'; // NOTE: module id: 987025

// NOTE: module id: 987025
export default function NewsletterConfirmation({ email, wantsPack = false, source = 'unknown', onChangeAddress = null }) {
  const inbox = inboxFor(email);
  return (
    <div className="flex flex-col gap-12">
      <p className="text-body-sm text-foreground">
        {'One last step. Open the email from '}
        {confirmationSender}
        {' and click confirm.'}
        {wantsPack ? ' Your Starter Pack lands right after.' : ''}
      </p>
      <EmailSentDetails
        to={email}
        subject={wantsPack ? 'Confirm and grab your Starter Pack' : 'Confirm your Annnimate subscription'}
      />
      <div className="flex flex-wrap items-center justify-between gap-12">
        {inbox ? (
          <Button
            href={inbox.href}
            target="_blank"
            rel="noopener noreferrer"
            theme="brand"
            size="sm"
            onClick={() => logger.track('confirm_inbox_opened', { source, provider: inbox.provider })}
          >
            {inbox.label}
          </Button>
        ) : <span />}
        {onChangeAddress ? (
          <button
            type="button"
            onClick={onChangeAddress}
            className="text-body-sm text-foreground-muted underline underline-offset-4 transition-colors duration-(--duration-quick) hover:text-foreground"
          >
            Wrong address?
          </button>
        ) : null}
      </div>
    </div>
  );
}
