import { useEffect } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import { TextDirection } from './TextDirection';

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
};

type ToolButton = {
  label: string;
  title: string;
  isActive: boolean;
  action: () => void;
  className?: string;
};

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'متن را اینجا بنویسید…',
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: false }),
      Underline,
      TextAlign.configure({ types: ['paragraph'] }),
      TextDirection,
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    onUpdate: ({ editor: instance }) => {
      onChange(instance.isEmpty ? '' : instance.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const normalized = value || '';
    if (current !== normalized && current !== '<p></p>') {
      editor.commands.setContent(normalized);
    }
  }, [value, editor]);

  const tools: ToolButton[] = editor
    ? [
        {
          label: 'B',
          title: 'بولد',
          isActive: editor.isActive('bold'),
          action: () => editor.chain().focus().toggleBold().run(),
          className: 'font-extrabold',
        },
        {
          label: 'I',
          title: 'ایتالیک',
          isActive: editor.isActive('italic'),
          action: () => editor.chain().focus().toggleItalic().run(),
          className: 'italic',
        },
        {
          label: 'U',
          title: 'زیرخط',
          isActive: editor.isActive('underline'),
          action: () => editor.chain().focus().toggleUnderline().run(),
          className: 'underline',
        },
        {
          label: '•',
          title: 'لیست',
          isActive: editor.isActive('bulletList'),
          action: () => editor.chain().focus().toggleBulletList().run(),
        },
        {
          label: '۱.',
          title: 'لیست شماره‌دار',
          isActive: editor.isActive('orderedList'),
          action: () => editor.chain().focus().toggleOrderedList().run(),
        },
        {
          label: '→',
          title: 'راست‌به‌چپ (RTL)',
          isActive: editor.isActive('textDirection', { dir: 'rtl' }),
          action: () => editor.chain().focus().setTextDirection('rtl').run(),
        },
        {
          label: '←',
          title: 'چپ‌به‌راست (LTR)',
          isActive: editor.isActive('textDirection', { dir: 'ltr' }),
          action: () => editor.chain().focus().setTextDirection('ltr').run(),
        },
        {
          label: '⟶',
          title: 'چینش راست',
          isActive: editor.isActive({ textAlign: 'right' }),
          action: () => editor.chain().focus().setTextAlign('right').run(),
        },
        {
          label: '⟷',
          title: 'چینش وسط',
          isActive: editor.isActive({ textAlign: 'center' }),
          action: () => editor.chain().focus().setTextAlign('center').run(),
        },
        {
          label: '☰',
          title: 'چینش دوطرفه',
          isActive: editor.isActive({ textAlign: 'justify' }),
          action: () => editor.chain().focus().setTextAlign('justify').run(),
        },
      ]
    : [];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-2 transition-all focus-within:border-primary focus-within:shadow-[0_0_0_3px_var(--ring-primary)]">
      <style>{`
        .tiptap { outline: none; }
        .tiptap p { margin: 0 0 0.5rem; }
        .tiptap ul, .tiptap ol { padding-inline-start: 1.5rem; list-style: revert; margin: 0.5rem 0; }
        .tiptap ul { list-style-type: disc; }
        .tiptap ol { list-style-type: decimal; }
        .tiptap li { margin: 0.25rem 0; }
        .tiptap li p { margin: 0; }
        .tiptap p.is-editor-empty:first-child::before { content: attr(data-placeholder); float: right; height: 0; pointer-events: none; color: var(--muted); }
      `}</style>
      {tools.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 border-b border-border px-2 py-1.5">
          {tools.map((tool) => (
            <button
              key={tool.title}
              type="button"
              title={tool.title}
              aria-label={tool.title}
              onMouseDown={(event) => event.preventDefault()}
              onClick={tool.action}
              className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm transition-colors active:scale-95 ${
                tool.isActive
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted hover:bg-surface hover:text-fg'
              } ${tool.className || ''}`}
            >
              {tool.label}
            </button>
          ))}
        </div>
      )}
      <EditorContent
        editor={editor}
        className="tiptap min-h-[180px] px-4 py-3 text-sm leading-7 text-fg"
      />
    </div>
  );
}