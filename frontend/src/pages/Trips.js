import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Star, MapPin, Search, Filter } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Trips = () => {
  const { t, language } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'rating'
  });

  useEffect(() => {
    fetchTrips();
  }, [filters]);

  const fetchTrips = async () => {
    setLoading(true);
    try {
      let url = `${API}/trips?sort_by=${filters.sortBy}`;
      if (filters.search) url += `&destination=${filters.search}`;
      if (filters.minPrice) url += `&min_price=${filters.minPrice}`;
      if (filters.maxPrice) url += `&max_price=${filters.maxPrice}`;
      
      const response = await axios.get(url);
      setTrips(response.data);
    } catch (error) {
      console.error('Error fetching trips:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 
          className="text-4xl font-bold text-foreground mb-8"
          style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
          data-testid="trips-page-title"
        >
          {t('trips')}
        </h1>

        <Card className="mb-8" data-testid="filters-card">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Input
                  placeholder={t('searchDestination')}
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  data-testid="search-destination-input"
                  className="w-full"
                />
              </div>
              <div>
                <Input
                  type="number"
                  placeholder={`${t('priceRange')} (Min)`}
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  data-testid="min-price-input"
                />
              </div>
              <div>
                <Input
                  type="number"
                  placeholder={`${t('priceRange')} (Max)`}
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  data-testid="max-price-input"
                />
              </div>
              <div>
                <Select value={filters.sortBy} onValueChange={(value) => setFilters({ ...filters, sortBy: value })}>
                  <SelectTrigger data-testid="sort-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">{t('sortByRating')}</SelectItem>
                    <SelectItem value="price">{t('price')}</SelectItem>
                    <SelectItem value="created_at">{t('sortByNewest')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <div className="text-center py-12" data-testid="loading-spinner">
            <p className="text-muted-foreground">{t('loading')}</p>
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-12" data-testid="no-results">
            <p className="text-muted-foreground">{t('noResultsFound')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {trips.map((trip, index) => (
              <Card 
                key={trip.id}
                className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover-lift cursor-pointer"
                onClick={() => navigate(`/trips/${trip.id}`)}
                data-testid={`trip-card-${index}`}
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={trip.images[0] || 'https://images.unsplash.com/photo-1639232974699-d9110f0a803a'}
                    alt={trip.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {language === 'ar' && trip.title_ar ? trip.title_ar : trip.title}
                    </h3>
                    <div className="flex items-center gap-1 text-secondary">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="font-semibold">{trip.rating || 0}</span>
                    </div>
                  </div>
                  <div className="flex items-center text-muted-foreground text-sm mb-4">
                    <MapPin className="h-4 w-4 me-1" />
                    <span>{language === 'ar' && trip.destination_ar ? trip.destination_ar : trip.destination}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-2xl font-bold text-primary">${trip.price}</span>
                      <span className="text-sm text-muted-foreground ms-1">/ {t('perPerson')}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{trip.duration_days} {t('days')}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Trips;