import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useWeatherForCityIds } from './useWeatherForCityIds';
import * as openWeather from '../api/openWeather';

// Mock the API module
vi.mock('../api/openWeather');

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('useWeatherForCityIds', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch weather data for city IDs', async () => {
    const mockData = {
      cnt: 2,
      list: [
        { id: 524901, name: 'Moscow', main: { temp: 7.75 } },
        { id: 703448, name: 'Kiev', main: { temp: 5.2 } }
      ]
    };

    vi.mocked(openWeather.fetchWeatherByCityIds).mockResolvedValue(mockData);

    const { result } = renderHook(
      () => useWeatherForCityIds([524901, 703448]),
      { wrapper: createWrapper() }
    );

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
    expect(openWeather.fetchWeatherByCityIds).toHaveBeenCalledWith([524901, 703448]);
  });

  it('should handle empty city IDs array', async () => {
    const mockData = { cnt: 0, list: [] };
    vi.mocked(openWeather.fetchWeatherByCityIds).mockResolvedValue(mockData);

    const { result } = renderHook(
      () => useWeatherForCityIds([]),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
  });

  it('should handle errors', async () => {
    const error = new Error('API Error');
    vi.mocked(openWeather.fetchWeatherByCityIds).mockRejectedValue(error);

    const { result } = renderHook(
      () => useWeatherForCityIds([524901]),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });
});
