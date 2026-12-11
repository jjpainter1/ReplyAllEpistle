import { marked } from 'marked';

export type EmailMessage = {
  from: string;
  to: string;
  cc?: string;
  subject: string;
  date: string;
  html: string;
};

export type ParsedThread = {
  messages: EmailMessage[];
  scriptureHtml: string;
};

const HEADER_NAMES: Record<string, string> = {
  from: 'From',
  to: 'To',
  cc: 'Cc',
  subject: 'Subject',
  date: 'Date',
};

const REQUIRED_HEADERS = ['from', 'to', 'subject', 'date'] as const;

export function parseThread(source: string, label = 'post'): ParsedThread {
  const text = source.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = text.split('\n');
  const messages: EmailMessage[] = [];
  const outside: string[] = [];
  let state: 'outside' | 'headers' | 'body' = 'outside';
  let headers: Record<string, string> | null = null;
  let body: string[] = [];

  const finish = () => {
    if (!headers) return;
    messages.push(buildMessage(headers, body, label, messages.length + 1));
    headers = null;
    body = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (state === 'outside' && trimmed === ':::email') {
      state = 'headers';
      headers = {};
      continue;
    }
    if (state !== 'outside' && trimmed === ':::') {
      finish();
      state = 'outside';
      continue;
    }
    if (state === 'headers') {
      if (trimmed === '') {
        state = 'body';
        continue;
      }
      const match = line.match(/^([A-Za-z]+):\s*(.*)$/);
      if (!match) {
        throw new Error(
          `${label}: an email header should look like "From: Name <email>", not "${line}".`,
        );
      }
      const key = match[1].toLowerCase();
      if (!HEADER_NAMES[key]) {
        throw new Error(
          `${label}: unknown email header "${match[1]}". Use From, To, Cc, Subject, and Date.`,
        );
      }
      if (headers?.[key]) {
        throw new Error(`${label}: an email repeats ${HEADER_NAMES[key]}.`);
      }
      const value = match[2].trim();
      if (!value) {
        throw new Error(`${label}: ${HEADER_NAMES[key]} is empty.`);
      }
      headers![key] = value;
      continue;
    }
    if (state === 'body') {
      body.push(line);
      continue;
    }
    outside.push(line);
  }

  if (state !== 'outside') {
    throw new Error(`${label}: an email block is missing its closing :::.`);
  }

  const outsideText = outside.join('\n');
  const scriptureParts = outsideText.split(/^##\s+What the text actually says\s*$/im);
  if (scriptureParts.length > 2) {
    throw new Error(`${label}: include "What the text actually says" only once.`);
  }
  const before = scriptureParts[0] ?? '';
  const scriptureMarkdown = scriptureParts[1]?.trim() ?? '';
  if (!isIgnorable(before)) {
    throw new Error(
      `${label}: write the thread as :::email blocks. Other text belongs under "## What the text actually says".`,
    );
  }
  if (messages.length === 0) {
    throw new Error(`${label}: add at least one :::email block.`);
  }

  return {
    messages,
    scriptureHtml: scriptureMarkdown ? renderMarkdown(scriptureMarkdown) : '',
  };
}

export function threadRssHtml(thread: ParsedThread): string {
  const messages = thread.messages
    .map((message) => {
      const cc = message.cc ? `<p><strong>Cc:</strong> ${escapeHtml(message.cc)}</p>` : '';
      return [
        '<article>',
        `<p><strong>From:</strong> ${escapeHtml(message.from)}</p>`,
        `<p><strong>To:</strong> ${escapeHtml(message.to)}</p>`,
        cc,
        `<p><strong>Subject:</strong> ${escapeHtml(message.subject)}</p>`,
        `<p><strong>Date:</strong> ${escapeHtml(message.date)}</p>`,
        message.html,
        '</article>',
      ].join('');
    })
    .join('');
  const scripture = thread.scriptureHtml
    ? `<section><h2>What the text actually says</h2>${thread.scriptureHtml}</section>`
    : '';
  return messages + scripture;
}

function buildMessage(
  headers: Record<string, string>,
  bodyLines: string[],
  label: string,
  index: number,
): EmailMessage {
  for (const key of REQUIRED_HEADERS) {
    if (!headers[key]) {
      throw new Error(`${label}: email ${index} is missing ${HEADER_NAMES[key]}.`);
    }
  }
  const markdown = bodyLines.join('\n').trim();
  if (!markdown) {
    throw new Error(`${label}: email ${index} needs a message body after a blank line.`);
  }
  const message: EmailMessage = {
    from: headers.from,
    to: headers.to,
    subject: headers.subject,
    date: headers.date,
    html: renderMarkdown(markdown),
  };
  if (headers.cc) message.cc = headers.cc;
  return message;
}

function renderMarkdown(markdown: string): string {
  return marked.parse(markdown, { async: false, gfm: true, breaks: true });
}

function isIgnorable(text: string): boolean {
  return text.replace(/<!--[\s\S]*?-->/g, '').trim() === '';
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
