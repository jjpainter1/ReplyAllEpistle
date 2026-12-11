import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { chapterLabel, formatPostDate } from './format.ts';
import { initials, parseAddressList, splitSubject } from './mail.ts';
import { parseThread, threadRssHtml } from './thread.ts';

const sample = `<!-- placeholder note -->\r\n:::email\r\nFrom: Dale Hargrove <dale.hargrove@floodplain.example>\r\nTo: Noah <noah@the-ark.example>\r\nCc: Filing <filing@floodplain.example>\r\nSubject: Ark - Ventilation Query\r\nDate: 17th of the second month, morning\r\n\r\nPlease confirm the opening.\r\n\r\n- Window\r\n- Vent\r\n:::\r\n\r\n:::email\r\nFrom: Noah <noah@the-ark.example>\r\nTo: Dale Hargrove <dale.hargrove@floodplain.example>\r\nSubject: RE: Ark - Ventilation Query\r\nDate: 17th of the second month, afternoon\r\n\r\nDale,\r\n\r\n> Please confirm the opening.\r\n\r\nIt is already in the instructions. A cubit is 3 < 4, which I mention only so the file stays exact.\r\n:::\r\n\r\n## What the text actually says\r\n\r\n**14** Make for yourself an ark of gopher wood.\r\n`;

describe('parseThread', () => {
  it('reads stacked replies, quoted text, and the closing scripture', () => {
    const parsed = parseThread(sample, 'ark');

    assert.equal(parsed.messages.length, 2);
    assert.equal(parsed.messages[0].from, 'Dale Hargrove <dale.hargrove@floodplain.example>');
    assert.equal(parsed.messages[0].to, 'Noah <noah@the-ark.example>');
    assert.equal(parsed.messages[0].cc, 'Filing <filing@floodplain.example>');
    assert.equal(parsed.messages[0].subject, 'Ark - Ventilation Query');
    assert.equal(parsed.messages[0].date, '17th of the second month, morning');
    assert.match(parsed.messages[0].html, /<p>Please confirm the opening\.<\/p>/);
    assert.match(parsed.messages[0].html, /<li>Window<\/li>/);
    assert.equal(parsed.messages[1].cc, undefined);
    assert.match(parsed.messages[1].html, /<blockquote>/);
    assert.match(parsed.messages[1].html, /Please confirm the opening/);
    assert.match(parsed.messages[1].html, /3 &lt; 4/);
    assert.match(parsed.scriptureHtml, /<strong>14<\/strong>/);
    assert.match(parsed.scriptureHtml, /gopher wood/);
    assert.doesNotMatch(parsed.messages[1].html, /gopher wood/);
    assert.doesNotMatch(parsed.scriptureHtml, /<h2>/);
    const feed = threadRssHtml(parsed);
    assert.match(feed, /Dale Hargrove &lt;dale\.hargrove@floodplain\.example&gt;/);
    assert.match(feed, /What the text actually says/);
    assert.match(feed, /gopher wood/);
  });

  it('keeps a single newline inside an email as a line break', () => {
    const parsed = parseThread(
      `:::email\nFrom: A\nTo: B\nSubject: Hi\nDate: Today\n\nDale Hargrove\nPermit Clerk\n:::\n`,
      'sig',
    );
    assert.match(parsed.messages[0].html, /Dale Hargrove<br>Permit Clerk/);
  });

  it('allows a thread with no scripture quotation yet', () => {
    const parsed = parseThread(
      `:::email\nFrom: A <a@example.com>\nTo: B\nSubject: Hi\nDate: Today\n\nHello.\n:::\n`,
      'short',
    );
    assert.equal(parsed.messages.length, 1);
    assert.equal(parsed.scriptureHtml, '');
  });

  it('rejects a message that omits Subject', () => {
    assert.throws(
      () =>
        parseThread(
          `:::email\nFrom: A\nTo: B\nDate: Today\n\nHello.\n:::\n`,
          'missing-subject',
        ),
      /Subject/,
    );
  });

  it('rejects prose left outside an email block', () => {
    assert.throws(
      () =>
        parseThread(
          `Hello there\n\n:::email\nFrom: A\nTo: B\nSubject: Hi\nDate: Today\n\nBody.\n:::\n`,
          'loose',
        ),
      /:::email/,
    );
  });

  it('rejects an unclosed email block', () => {
    assert.throws(
      () =>
        parseThread(
          `:::email\nFrom: A\nTo: B\nSubject: Hi\nDate: Today\n\nBody.\n`,
          'open',
        ),
      /closing/,
    );
  });

  it('rejects a thread with no messages', () => {
    assert.throws(() => parseThread(`## What the text actually says\n\n**1** Text.\n`, 'empty'), /at least one/);
  });
});

describe('splitSubject', () => {
  it('separates a chain of RE: prefixes', () => {
    assert.deepEqual(splitSubject('RE: RE: Ark - Ventilation Query'), {
      prefix: 'RE: RE:',
      rest: 'Ark - Ventilation Query',
    });
  });

  it('leaves an ordinary subject intact', () => {
    assert.deepEqual(splitSubject('Ark - Ventilation Query'), {
      prefix: '',
      rest: 'Ark - Ventilation Query',
    });
  });
});

describe('parseAddressList', () => {
  it('splits a display name from an email address', () => {
    assert.deepEqual(parseAddressList('Dale Hargrove <dale.hargrove@floodplain.example>'), [
      { name: 'Dale Hargrove', email: 'dale.hargrove@floodplain.example' },
    ]);
  });

  it('keeps a bare name and a comma-separated list', () => {
    assert.deepEqual(parseAddressList('Noah'), [{ name: 'Noah' }]);
    assert.deepEqual(
      parseAddressList('Filing <filing@floodplain.example>, Records <records@floodplain.example>'),
      [
        { name: 'Filing', email: 'filing@floodplain.example' },
        { name: 'Records', email: 'records@floodplain.example' },
      ],
    );
  });
});

describe('initials', () => {
  it('uses the first and last word, or one letter for a single name', () => {
    assert.equal(initials('Dale Hargrove'), 'DH');
    assert.equal(initials('Noah'), 'N');
    assert.equal(initials('   '), '?');
  });
});

describe('formatPostDate', () => {
  it('formats a calendar date without shifting the day', () => {
    assert.equal(formatPostDate(new Date('2026-12-11T00:00:00.000Z')), 'December 11, 2026');
  });
});

describe('chapterLabel', () => {
  it('keeps the book name and the first chapter number', () => {
    assert.equal(chapterLabel('Genesis 6:14-16, 22'), 'Genesis 6');
    assert.equal(chapterLabel('1 Corinthians 13:4-7'), '1 Corinthians 13');
    assert.equal(chapterLabel('Song of Solomon 2:1-2'), 'Song of Solomon 2');
    assert.equal(chapterLabel('Habakkuk'), 'the full chapter');
  });
});
