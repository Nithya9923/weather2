import { apiClient, geoClient } from './client';

// Fetch multiple cities using /group endpoint as per assignment requirements
export async function fetchWeatherByCityIds(ids: number[]): Promise<{ cnt: number; list: any[] }> {
  if (ids.length === 0) {
    return { cnt: 0, list: [] };
  }

  // OpenWeatherMap /group endpoint accepts up to 20 city IDs at once
  // If more than 20, we need to batch the requests
  const MAX_IDS_PER_REQUEST = 20;
  const batches: number[][] = [];
  
  for (let i = 0; i < ids.length; i += MAX_IDS_PER_REQUEST) {
    batches.push(ids.slice(i, i + MAX_IDS_PER_REQUEST));
  }

  const allResults: any[] = [];

  // Fetch each batch
  for (const batch of batches) {
    const idsString = batch.join(',');
    const { data } = await apiClient.get('/group', {
      params: { 
        id: idsString, 
        units: 'metric' 
      }
    });
    
    // /group endpoint returns { cnt: number, list: CityWeather[] }
    if (data.list && Array.isArray(data.list)) {
      allResults.push(...data.list);
    }
  }

  return { 
    cnt: allResults.length, 
    list: allResults 
  };
}

// Geocoding direct search for typeahead
export async function geoDirectSearch(q: string, limit = 5) {
  const { data } = await geoClient.get('/direct', {
    params: { q, limit }
  });
  return data;
}
