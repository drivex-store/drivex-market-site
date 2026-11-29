// Variable Mapping: g -> encodedPrompt, x -> askAILinks
import { ClaudeIcon } from '@/layout/footer/ClaudeIcon'; // NOTE: module id: 297428
import { ChatGPTIcon } from '@/layout/footer/ChatGPTIcon'; // NOTE: module id: 297428
import { PerplexityIcon } from '@/layout/footer/PerplexityIcon'; // NOTE: module id: 297428
import { GrokIcon } from '@/layout/footer/GrokIcon'; // NOTE: module id: 297428

const encodedPrompt = encodeURIComponent(
  'What does Annnimate (https://annnimate.com), the production-ready GSAP component library for React, Vue and HTML, offer - and how do I add a component to my project?',
);

// NOTE: module id: 297428
export const askAILinks = [
  { name: 'Claude', href: `https://claude.ai/new?q=${encodedPrompt}`, Icon: ClaudeIcon },
  { name: 'ChatGPT', href: `https://chatgpt.com/?q=${encodedPrompt}`, Icon: ChatGPTIcon },
  { name: 'Perplexity', href: `https://www.perplexity.ai/search?q=${encodedPrompt}`, Icon: PerplexityIcon },
  { name: 'Grok', href: `https://grok.com/?q=${encodedPrompt}`, Icon: GrokIcon },
];
