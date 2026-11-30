import { describe, it, expect } from 'vitest';
import { generateHTML, generateJSON } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextDirection } from './TextDirection';

const extensions = [
  StarterKit.configure({ heading: false }),
  Underline,
  TextAlign.configure({ types: ['paragraph'] }),
  TextDirection,
];

describe('TextDirection extension', () => {
  it('renders a span with dir="rtl" for the rtl mark', () => {
    const json = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'سلام',
              marks: [{ type: 'textDirection', attrs: { dir: 'rtl' } }],
            },
          ],
        },
      ],
    };

    const html = generateHTML(json as any, extensions as any);
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('سلام');
  });

  it('does not add dir when no mark is present', () => {
    const json = {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'plain' }] },
      ],
    };

    const html = generateHTML(json as any, extensions as any);
    expect(html).not.toContain('dir=');
    expect(html).toContain('plain');
  });

  it('parses dir attribute back into the mark (round trip)', () => {
    const json = generateJSON(
      '<p><span dir="ltr">abc</span></p>',
      extensions as any,
    );

    const paragraph: any = (json as any).content?.[0];
    const textNode = paragraph?.content?.[0];
    const mark = textNode?.marks?.find(
      (m: any) => m.type === 'textDirection',
    );

    expect(mark).toBeTruthy();
    expect(mark.attrs.dir).toBe('ltr');
  });
});