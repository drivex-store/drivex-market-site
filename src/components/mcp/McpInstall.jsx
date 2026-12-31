'use client';

// Variable Mapping: c -> MCP_URL, u -> CLAUDE_CODE_CMD, d -> CURSOR_DEEPLINK, f -> VSCODE_LINK, m -> MCP_JSON, h -> trackMcpInstall, p -> CopyBlock, g -> DeepLinkButton, v -> AuthNote, x -> CLIENT_TABS

import { useState } from 'react';
import { toast } from 'sonner';
import { CopyIcon } from '@/shared/icons'; // NOTE: module id: 999723
import { ExternalLinkIcon } from '@/components/icons/ExternalLinkIcon'; // NOTE: module id: 683845
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746
import { Tabs } from '@/components/ui/Tabs'; // NOTE: module id: 512922
import { analytics } from '@/lib/utils/logger'; // NOTE: module id: 943348

const MCP_URL = 'https://annnimate.com/api/mcp';

export const CLAUDE_CODE_CMD = `claude mcp add --transport http annnimate ${MCP_URL}`;

export const CURSOR_DEEPLINK =
  'cursor://anysphere.cursor-deeplink/mcp/install?name=annnimate&config=eyJ1cmwiOiJodHRwczovL2Fubm5pbWF0ZS5jb20vYXBpL21jcCJ9';

export const VSCODE_LINK =
  'https://vscode.dev/redirect/mcp/install?name=annnimate&config=%7B%22name%22%3A%22annnimate%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fannnimate.com%2Fapi%2Fmcp%22%7D';

const MCP_JSON = `{
  "mcpServers": {
    "annnimate": {
      "url": "${MCP_URL}"
    }
  }
}`;

export const trackMcpInstall = (client) =>
  analytics.track('mcp_install_clicked', { client });

function copyText(text, successMessage = 'Copied') {
  navigator.clipboard
    .writeText(text)
    .then(() => toast.success(successMessage))
    .catch(() => toast.error('Copy failed - select and copy manually'));
}

function CopyBlock({ text, display, ariaLabel, client }) {
  const isMultiline = (display || text).includes('\n');

  return (
    <div
      className={cn(
        'flex gap-8 border border-foreground/12 bg-background-muted',
        isMultiline ? 'items-start p-12' : 'items-center py-8 pl-12 pr-8',
      )}
    >
      <code className="text-mono-sm min-w-0 flex-1 whitespace-pre-wrap break-all text-foreground">
        {display || text}
      </code>
      <button
        type="button"
        onClick={() => {
          trackMcpInstall(client);
          copyText(text);
        }}
        aria-label={ariaLabel || 'Copy to clipboard'}
        className="inline-flex size-24 shrink-0 items-center justify-center text-foreground-muted transition-colors duration-(--duration-fast) ease-(--ease-expo-out) hover:text-foreground"
      >
        <CopyIcon className="size-14" />
      </button>
    </div>
  );
}

function DeepLinkButton({ href, client, children }) {
  return (
    <a
      href={href}
      onClick={() => trackMcpInstall(client)}
      className="text-mono-sm inline-flex items-center gap-8 border border-foreground/15 px-16 py-10 text-foreground transition-colors duration-(--duration-quick) ease-(--ease-expo-out) hover:border-brand hover:text-brand"
    >
      {children}
      <ExternalLinkIcon className="size-12" />
    </a>
  );
}

function AuthNote() {
  return (
    <p className="text-body-sm m-0 text-foreground-muted">
      No API key needed. Your client opens a browser sign-in with your normal
      Annnimate account the first time it connects.
    </p>
  );
}

const CLIENT_TABS = [
  { id: 'claude-code', label: 'Claude Code' },
  { id: 'cursor', label: 'Cursor' },
  { id: 'vscode', label: 'VS Code' },
  { id: 'claude', label: 'Claude' },
  { id: 'other', label: 'Other' },
];

// NOTE: module id: 782549
export default function McpInstall({ variant = 'full', className }) {
  const [activeTab, setActiveTab] = useState('claude-code');

  if (variant === 'compact') {
    return (
      <div className={cn('flex flex-col gap-12', className)}>
        <CopyBlock
          text={CLAUDE_CODE_CMD}
          client="claude-code"
          ariaLabel="Copy the Claude Code command"
        />
        <div className="flex flex-wrap items-center gap-8">
          <DeepLinkButton href={CURSOR_DEEPLINK} client="cursor">
            Add to Cursor
          </DeepLinkButton>
          <DeepLinkButton href={VSCODE_LINK} client="vscode">
            Add to VS Code
          </DeepLinkButton>
        </div>
        <AuthNote />
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-16', className)}>
      <Tabs
        tabs={CLIENT_TABS}
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel="MCP client"
      />
      {activeTab === 'claude-code' ? (
        <div className="flex flex-col gap-12">
          <p className="text-body-sm m-0 text-foreground-muted">
            One command, then run{' '}
            <code className="font-mono text-foreground">/mcp</code> and pick
            annnimate → Authenticate:
          </p>
          <CopyBlock
            text={CLAUDE_CODE_CMD}
            client="claude-code"
            ariaLabel="Copy the Claude Code command"
          />
          <AuthNote />
        </div>
      ) : null}
      {activeTab === 'cursor' ? (
        <div className="flex flex-col gap-12">
          <DeepLinkButton href={CURSOR_DEEPLINK} client="cursor">
            Add to Cursor
          </DeepLinkButton>
          <p className="text-body-sm m-0 text-foreground-muted">
            Cursor opens with the server pre-filled - click Add, then sign in
            when it asks. Or add it manually to{' '}
            <code className="font-mono text-foreground">
              ~/.cursor/mcp.json
            </code>
            :
          </p>
          <CopyBlock
            text={MCP_JSON}
            client="cursor"
            ariaLabel="Copy the mcp.json snippet"
          />
        </div>
      ) : null}
      {activeTab === 'vscode' ? (
        <div className="flex flex-col gap-12">
          <DeepLinkButton href={VSCODE_LINK} client="vscode">
            Add to VS Code
          </DeepLinkButton>
          <p className="text-body-sm m-0 text-foreground-muted">
            VS Code opens with the server pre-filled - confirm, then sign in
            when it asks. Works with Copilot agent mode (VS Code 1.99+).
          </p>
          <AuthNote />
        </div>
      ) : null}
      {activeTab === 'claude' ? (
        <div className="flex flex-col gap-12">
          <p className="text-body-sm m-0 text-foreground-muted">
            Claude Desktop and claude.ai (Pro/Max): Settings → Connectors → Add
            custom connector, then paste the server URL:
          </p>
          <CopyBlock
            text={MCP_URL}
            client="claude"
            ariaLabel="Copy the server URL"
          />
          <AuthNote />
        </div>
      ) : null}
      {activeTab === 'other' ? (
        <div className="flex flex-col gap-12">
          <p className="text-body-sm m-0 text-foreground-muted">
            Any MCP client that speaks Streamable HTTP works. Endpoint:
          </p>
          <CopyBlock
            text={MCP_URL}
            client="other"
            ariaLabel="Copy the server URL"
          />
          <p className="text-body-sm m-0 text-foreground-muted">
            Standard JSON config (Windsurf, Zed, Cline, ...):
          </p>
          <CopyBlock
            text={MCP_JSON}
            client="other"
            ariaLabel="Copy the mcp.json snippet"
          />
          <p className="text-body-sm m-0 text-foreground-muted">
            If your client can't do a browser sign-in (CI, scripts), generate an
            API key in Settings → MCP server and send it as{' '}
            <code className="font-mono text-foreground">
              Authorization: Bearer anm_...
            </code>
          </p>
        </div>
      ) : null}
    </div>
  );
}
