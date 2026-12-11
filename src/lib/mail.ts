export type Address = {
  name: string;
  email?: string;
};

export function splitSubject(subject: string): { prefix: string; rest: string } {
  const match = subject.match(/^((?:RE:\s*)+)([\s\S]*)$/i);
  if (!match) return { prefix: '', rest: subject };
  return { prefix: match[1].replace(/\s+/g, ' ').trim(), rest: match[2].trim() };
}

export function parseAddressList(value: string): Address[] {
  return value
    .split(',')
    .map((part) => splitAddress(part))
    .filter((address) => address.name.length > 0);
}

export function initials(name: string): string {
  const words = name
    .replace(/<[^>]*>/g, '')
    .split(/\s+/)
    .map((word) => word.replace(/[^A-Za-z]/g, ''))
    .filter((word) => word.length > 0);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0][0].toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function splitAddress(value: string): Address {
  const match = value.trim().match(/^(.*)<([^>]+)>\s*$/);
  if (!match) return { name: value.trim() };
  const name = match[1].trim();
  const email = match[2].trim();
  if (!name) return { name: email, email };
  return { name, email };
}
