import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Class Management header', () => {
  render(<App />);
  const headerElement = screen.getByText(/Quản lý Lớp học/i);
  expect(headerElement).toBeInTheDocument();
});
