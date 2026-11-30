import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import RichTextEditor from './RichTextEditor';

describe('RichTextEditor', () => {
  it('renders the toolbar with formatting controls', () => {
    render(<RichTextEditor value="" onChange={() => {}} />);

    expect(screen.getByLabelText('بولد')).toBeInTheDocument();
    expect(screen.getByLabelText('ایتالیک')).toBeInTheDocument();
    expect(screen.getByLabelText('زیرخط')).toBeInTheDocument();
    expect(screen.getByLabelText(/RTL/)).toBeInTheDocument();
    expect(screen.getByLabelText(/LTR/)).toBeInTheDocument();
  });

  it('shows the initial content', () => {
    render(<RichTextEditor value="<p>سلام دنیا</p>" onChange={() => {}} />);
    expect(screen.getByText('سلام دنیا')).toBeInTheDocument();
  });
});