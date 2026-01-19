import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import { Card, CardContent } from '../components/ui/card';
import { Star, MapPin, Sparkles, Search } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Companies = () => {
  const { t, language } = useTheme();
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    country: '',
    sortBy: 'rating',
    verifiedOnly: false
  });

  useEffect(() => {
    fetchCompanies();
  }, [filters]);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      let url = `${API}/companies?sort_by=${filters.sortBy}`;
      if (filters.country) url += `&country=${filters.country}`;
      if (filters.verifiedOnly) url += `&is_verified=true`;
      
      const response = await axios.get(url);
      setCompanies(response.data);
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 
          className="text-4xl font-bold text-foreground mb-8"
          style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
          data-testid="companies-page-title"
        >
          {t('companies')}
        </h1>

        <Card className="mb-8" data-testid="filters-card">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                placeholder={t('country')}
                value={filters.country}
                onChange={(e) => setFilters({ ...filters, country: e.target.value })}
                data-testid="country-filter-input"
              />
              <Select value={filters.sortBy} onValueChange={(value) => setFilters({ ...filters, sortBy: value })}>
                <SelectTrigger data-testid="sort-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rating">{t('sortByRating')}</SelectItem>
                  <SelectItem value="reviews_count">{t('sortByReviews')}</SelectItem>
                  <SelectItem value="created_at">{t('sortByNewest')}</SelectItem>
                </SelectContent>
              </Select>
              <Select 
                value={filters.verifiedOnly.toString()} 
                onValueChange={(value) => setFilters({ ...filters, verifiedOnly: value === 'true' })}
              >
                <SelectTrigger data-testid="verified-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="false">{t('allCountries')}</SelectItem>
                  <SelectItem value="true">{t('verifiedOnly')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <div className="text-center py-12" data-testid="loading-spinner">
            <p className="text-muted-foreground">{t('loading')}</p>
          </div>
        ) : companies.length === 0 ? (
          <div className="text-center py-12" data-testid="no-results">
            <p className="text-muted-foreground">{t('noResultsFound')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {companies.map((company, index) => (
              <Card 
                key={company.id}
                className="group hover:shadow-xl transition-all duration-300 hover-lift cursor-pointer"
                onClick={() => navigate(`/companies/${company.id}`)}
                data-testid={`company-card-${index}`}
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <img
                    src={company.cover_image_url || 'https://images.unsplash.com/photo-1565688527174-775059ac429c'}
                    alt={company.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-secondary/20 flex-shrink-0">
                      <img
                        src={company.logo_url || 'https://images.unsplash.com/photo-1729830375022-b0248100c501'}
                        alt={company.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-bold text-foreground mb-1 truncate">
                        {company.name}
                      </h3>
                      <div className="flex items-center text-muted-foreground text-sm">
                        <MapPin className="h-4 w-4 me-1" />
                        <span>{company.country}</span>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {company.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-secondary">
                      <Star className="h-5 w-5 fill-current" />
                      <span className="font-semibold">{company.rating}</span>
                      <span className="text-xs text-muted-foreground">({company.reviews_count})</span>
                    </div>
                    {company.is_verified && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                        <Sparkles className="h-3 w-3" />
                        {t('verified')}
                      </span>
                    )}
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

export default Companies;