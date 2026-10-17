import { Placement } from '@simbox/contracts';
import { render, screen } from '@testing-library/react';
import { PlacementChip, TagChip } from './chips';

describe('chips', () => {
  it('say where an item is in words', () => {
    render(<PlacementChip placement={Placement.Floating} />);
    expect(screen.getByText('Floating')).toBeInTheDocument();
  });

  it('show a tag name', () => {
    render(<TagChip label="gpu" />);
    expect(screen.getByText('gpu')).toBeInTheDocument();
  });
});
