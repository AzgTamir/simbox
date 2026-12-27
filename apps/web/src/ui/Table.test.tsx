import { TableCell, TableRow } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { Table } from './Table';

describe('Table', () => {
  it('fills one row with the empty text when there are no rows', () => {
    render(<Table heads={['A', 'B']} empty="Nothing here." />);
    const cell = screen.getByText('Nothing here.');
    expect(cell).toHaveAttribute('colspan', '2');
  });

  it('treats a list of nothing but false and null as no rows', () => {
    render(
      <Table heads={['A']} empty="Nothing here.">
        {[false, null]}
      </Table>,
    );
    expect(screen.getByText('Nothing here.')).toBeInTheDocument();
  });

  it('shows the rows, and no empty text, when there are rows', () => {
    render(
      <Table heads={['A']} empty="Nothing here.">
        <TableRow>
          <TableCell>one</TableCell>
        </TableRow>
      </Table>,
    );
    expect(screen.getByText('one')).toBeInTheDocument();
    expect(screen.queryByText('Nothing here.')).not.toBeInTheDocument();
  });

  it('centers the headings it is told to', () => {
    render(<Table heads={['A', 'B']} centered={[1]} />);
    expect(screen.getByText('B')).toHaveClass('MuiTableCell-alignCenter');
    expect(screen.getByText('A')).not.toHaveClass('MuiTableCell-alignCenter');
  });
});
