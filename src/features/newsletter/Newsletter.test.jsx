import { fireEvent, render, screen } from '@testing-library/react';
import Newsletter from './Newsletter';

test('no message while typing; confirmation only after submit', () => {
  const assign = vi.fn();
  Object.defineProperty(window, 'location', {
    value: {
      ...window.location,
      set href(v) {
        assign(v);
      },
    },
    writable: true,
  });
  render(<Newsletter />);
  const input = screen.getByLabelText('Email address');
  fireEvent.change(input, { target: { value: 'a@b.com' } });
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
  fireEvent.submit(input.closest('form'));
  expect(screen.getByRole('status')).not.toBeEmptyDOMElement();
  expect(assign).toHaveBeenCalledWith(expect.stringContaining('mailto:'));
});
