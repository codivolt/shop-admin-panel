import { Mark, mergeAttributes } from '@tiptap/core';

export type TextDirectionOptions = {
  types: string[];
};

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    textDirection: {
      setTextDirection: (direction: 'rtl' | 'ltr') => ReturnType;
      unsetTextDirection: () => ReturnType;
    };
  }
}

export const TextDirection = Mark.create<TextDirectionOptions>({
  name: 'textDirection',

  addOptions() {
    return {
      types: ['textStyle'],
    };
  },

  addAttributes() {
    return {
      dir: {
        default: null,
        parseHTML: (element) => element.getAttribute('dir'),
        renderHTML: (attributes) =>
          attributes.dir ? { dir: attributes.dir } : {},
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[dir]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setTextDirection:
        (direction) =>
        ({ chain }) =>
          chain().setMark(this.name, { dir: direction }).run(),
      unsetTextDirection:
        () =>
        ({ chain }) =>
          chain().unsetMark(this.name).run(),
    };
  },
});