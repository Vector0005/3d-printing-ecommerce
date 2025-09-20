/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import '@testing-library/jest-dom';

// Simple test component to verify setup
const TestComponent = () => {
  return (
    <div>
      <h1>Admin Dashboard Test</h1>
      <button>Test Button</button>
    </div>
  );
};

// Helper function to render component with router
const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('AdminDashboard Tests', () => {
  it('should render test component', () => {
    renderWithRouter(<TestComponent />);
    
    expect(screen.getByText('Admin Dashboard Test')).toBeInTheDocument();
    expect(screen.getByText('Test Button')).toBeInTheDocument();
  });

  it('should handle button click', () => {
    renderWithRouter(<TestComponent />);
    
    const button = screen.getByText('Test Button');
    fireEvent.click(button);
    
    // Button should still be in document after click
    expect(button).toBeInTheDocument();
  });


});