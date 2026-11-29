'use client';

// Variable Mapping: e -> name, r -> href, i -> Icon
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { logger } from '@/lib/utils/logger'; // NOTE: module id: 943348
import { askAILinks } from '@/lib/config/askAI.config'; // NOTE: module id: 297428

// NOTE: module id: 297428
export function AskAI() {
  return (
    <div className="flex flex-wrap items-center gap-x-12 gap-y-8">
      <span className="text-mono-sm text-foreground-muted">{translate('common.footer.askAi')}</span>
      <div className="flex items-center gap-6">
        {askAILinks.map(({ name, href, Icon }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ask about Annnimate on ${name}`}
            onClick={() => logger.askAi.clicked(name.toLowerCase())}
            className="inline-flex size-40 items-center justify-center border lg:size-28 border-foreground/10 text-foreground-muted transition-colors duration-300 ease-out hover:border-foreground/30 hover:text-foreground"
          >
            <Icon />
          </a>
        ))}
      </div>
    </div>
  );
}
