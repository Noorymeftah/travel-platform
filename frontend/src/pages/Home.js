import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Search, Star, MapPin, TrendingUp, Sparkles, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Home = () => {
  const { t, language } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [featuredTrips, setFeaturedTrips] = useState([]);
  const [topCompanies, setTopCompanies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tripsRes, companiesRes] = await Promise.all([
        axios.get(`${API}/trips?sort_by=rating`),
        axios.get(`${API}/companies?sort_by=rating`)
      ]);
      setFeaturedTrips(tripsRes.data.slice(0, 6));
      setTopCompanies(companiesRes.data.slice(0, 4));
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleSearch = () => {
    navigate(`/trips?search=${searchQuery}`);
  };

  return (
    <div className="min-h-screen">
      <section 
        className="relative h-[600px] flex items-center justify-center"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?crop=entropy&cs=srgb&fm=jpg&q=85)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
        data-testid="hero-section"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-primary/80"></div>
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <h1 
            className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700"
            style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
            data-testid="hero-title"
          >
            {t('heroTitle')}
          </h1>
          <p className="text-lg sm:text-xl text-white/90 mb-8 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
            {t('heroSubtitle')}
          </p>
          
          <div className="glassmorphism rounded-full p-2 max-w-2xl mx-auto flex gap-2 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200" data-testid="search-bar">
            <Input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="border-0 bg-transparent text-white placeholder:text-white/70 focus-visible:ring-0"
              data-testid="search-input"
            />
            <Button
              onClick={handleSearch}
              className="rounded-full bg-secondary hover:bg-secondary/90 text-white px-8"
              data-testid="search-button"
            >
              <Search className="h-5 w-5 me-2" />
              {t('searchButton')}
            </Button>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24" data-testid="featured-trips-section">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h2 
              className="text-3xl sm:text-4xl font-bold text-foreground mb-2"
              style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
            >
              {t('featuredOffers')}
            </h2>
            <div className="h-1 w-24 gold-shimmer rounded-full"></div>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate('/trips')}
            className="rounded-full hover-lift"
            data-testid="view-all-trips"
          >
            {t('viewAll')}
            <ArrowRight className={`h-4 w-4 ${language === 'ar' ? 'me-2' : 'ms-2'}`} />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredTrips.map((trip, index) => (
            <Card 
              key={trip.id} 
              className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover-lift cursor-pointer border-border/40"
              onClick={() => navigate(`/trips/${trip.id}`)}
              data-testid={`trip-card-${index}`}
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={trip.images[0] || 'https://images.unsplash.com/photo-1639232974699-d9110f0a803a?crop=entropy&cs=srgb&fm=jpg&q=85'}
                  alt={trip.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}>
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
      </section>

      <section className="bg-accent/50 py-24" data-testid="top-companies-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 
              className="text-3xl sm:text-4xl font-bold text-foreground mb-2"
              style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
            >
              {t('topCompanies')}
            </h2>
            <div className="h-1 w-24 gold-shimmer rounded-full mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {topCompanies.map((company, index) => (
              <Card 
                key={company.id}
                className="group hover:shadow-xl transition-all duration-300 hover-lift cursor-pointer"
                onClick={() => navigate(`/companies/${company.id}`)}
                data-testid={`company-card-${index}`}
              >
                <CardContent className="p-6 text-center">
                  <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden border-4 border-secondary/20">
                    <img
                      src={company.logo_url || 'https://images.unsplash.com/photo-1729830375022-b0248100c501?crop=entropy&cs=srgb&fm=jpg&q=85'}
                      alt={company.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}>
                    {company.name}
                  </h3>
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2">
                    <MapPin className="h-4 w-4" />
                    <span>{company.country}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 text-secondary">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="font-semibold">{company.rating}</span>
                    <span className="text-xs text-muted-foreground">({company.reviews_count})</span>
                  </div>
                  {company.is_verified && (
                    <div className="mt-3">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                        <Sparkles className="h-3 w-3" />
                        {t('verified')}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button
              onClick={() => navigate('/companies')}
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6"
              data-testid="browse-all-companies"
            >
              {t('browseCompanies')}
              <TrendingUp className={`h-5 w-5 ${language === 'ar' ? 'me-2' : 'ms-2'}`} />
            </Button>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24" data-testid="cta-section">
        <div className="glassmorphism rounded-3xl p-12 text-center">
          <Sparkles className="h-16 w-16 mx-auto mb-6 text-secondary" />
          <h2 
            className="text-3xl sm:text-4xl font-bold text-foreground mb-4"
            style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
          >
            {t('aiRecommendations')}
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t('getRecommendations')}
          </p>
          <Button
            onClick={() => navigate(user ? '/ai-recommendations' : '/login')}
            className="rounded-full bg-secondary text-white hover:bg-secondary/90 px-8 py-6 text-lg"
            data-testid="get-ai-recommendations"
          >
            {t('getRecommendation')}
            <Sparkles className={`h-5 w-5 ${language === 'ar' ? 'me-2' : 'ms-2'}`} />
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Home;