import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '@/App';
import { ErrorBoundary } from '@/components/ErrorBoundary';

function ExplodingChild(): never {
  throw new Error('Simulated internal render failure with /etc/passwd');
}

describe('Storefront UI integration & ErrorBoundary safety', () => {
  it('renders 15,000-record catalog storefront and supports category filtering, search validation, and cart drawer', () => {
    render(<App />);

    expect(screen.getByText('Morrow Objects')).toBeInTheDocument();
    expect(screen.getByText('15,000')).toBeInTheDocument();

    // Filter by category tab
    const audioTab = screen.getByRole('tab', { name: 'Audio Hardware' });
    fireEvent.click(audioTab);
    expect(screen.getByText(/2,500 matching objects/i)).toBeInTheDocument();

    // Reject HTML angle brackets in search input with clear non-crashing alert
    const searchInput = screen.getByLabelText(/Search by SKU, name/i);
    fireEvent.change(searchInput, { target: { value: '<script>' } });
    expect(screen.getByRole('alert')).toHaveTextContent(
      /Angle brackets \(< or >\) are not permitted/i,
    );

    // Clear invalid input and search a valid SKU
    fireEvent.change(searchInput, { target: { value: 'MRW-00002' } });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText(/1 matching objects/i)).toBeInTheDocument();

    // Add item to bag and confirm order inside CartDrawer
    const addButtons = screen.getAllByRole('button', { name: /Add to Bag/i });
    fireEvent.click(addButtons[0]);
    expect(screen.getByRole('dialog', { name: 'Shopping bag' })).toBeInTheDocument();

    const confirmButton = screen.getByRole('button', { name: /Confirm Studio Order/i });
    fireEvent.click(confirmButton);
    expect(screen.getByText(/Order #MRW-1041 Confirmed/i)).toBeInTheDocument();
  });

  it('catches unexpected render exceptions in ErrorBoundary without exposing internals', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ExplodingChild />
      </ErrorBoundary>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).not.toHaveTextContent('/etc/passwd');
    expect(alert).toHaveTextContent(/Something went wrong while loading the catalog/i);

    consoleErrorSpy.mockRestore();
  });
});
