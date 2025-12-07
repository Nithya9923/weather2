import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { expect, test, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import CityCard from './CityCard';
import { FavoritesProvider } from '../../contexts/FavoritesContext';
import type { CityWeather } from '../../types';

const mockCity: CityWeather = {
  id: 524901,
  name: 'Moscow',
  weather: [
    {
      id: 800,
      main: 'Clear',
      description: 'clear sky',
      icon: '01d'
    }
  ],
  main: {
    temp: 7.75,
    temp_min: 7,
    temp_max: 9,
    pressure: 1026,
    humidity: 57
  },
  wind: {
    speed: 3,
    deg: 130
  },
  clouds: {
    all: 0
  },
  dt: 1457609400,
  sys: {
    country: 'RU'
  }
};

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <FavoritesProvider>
      {component}
    </FavoritesProvider>
  );
};

test('renders city name and country', () => {
  renderWithProviders(<CityCard city={mockCity} />);
  expect(screen.getByText(/Moscow/i)).toBeInTheDocument();
  expect(screen.getByText(/RU/i)).toBeInTheDocument();
});

test('renders temperature', () => {
  renderWithProviders(<CityCard city={mockCity} />);
  expect(screen.getByText(/8°C/i)).toBeInTheDocument(); // Math.round(7.75) = 8
});

test('renders weather description', () => {
  renderWithProviders(<CityCard city={mockCity} />);
  expect(screen.getByText(/clear sky/i)).toBeInTheDocument();
});

test('renders weather details', () => {
  renderWithProviders(<CityCard city={mockCity} />);
  expect(screen.getByText(/Humidity: 57%/i)).toBeInTheDocument();
  expect(screen.getByText(/Wind: 3 m\/s/i)).toBeInTheDocument();
});

test('toggles favorite when star button is clicked', () => {
  renderWithProviders(<CityCard city={mockCity} />);
  const favoriteButton = screen.getByTitle(/add to favorites/i);
  
  // Initially not favorited
  expect(favoriteButton).toBeInTheDocument();
  
  // Click to add to favorites
  fireEvent.click(favoriteButton);
  
  // Should now show remove from favorites
  expect(screen.getByTitle(/remove from favorites/i)).toBeInTheDocument();
  
  // Click again to remove from favorites
  fireEvent.click(screen.getByTitle(/remove from favorites/i));
  
  // Should be back to add to favorites
  expect(screen.getByTitle(/add to favorites/i)).toBeInTheDocument();
});

test('displays weather icon', () => {
  renderWithProviders(<CityCard city={mockCity} />);
  const icon = screen.getByAltText(/clear sky/i);
  expect(icon).toBeInTheDocument();
  expect(icon).toHaveAttribute('src', expect.stringContaining('01d'));
});
