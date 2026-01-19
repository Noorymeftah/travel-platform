import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Star, MapPin, Mail, Phone, MessageCircle, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CompanyDetails = () => {
  const { id } = useParams();
  const { t, language } = useTheme();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanyDetails();
  }, [id]);

  const fetchCompanyDetails = async () => {
    try {
      const companyRes = await axios.get(`${API}/companies/${id}`);
      setCompany(companyRes.data);

      const tripsRes = await axios.get(`${API}/trips?company_id=${id}`);
      setTrips(tripsRes.data);
    } catch (error) {
      console.error('Error fetching company details:', error);
      toast.error(t('error'));
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><p>{t('loading')}</p></div>;
  }

  if (!company) {
    return <div className="min-h-screen flex items-center justify-center"><p>{t('noResultsFound')}</p></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div 
        className="h-80 bg-cover bg-center"
        style={{ backgroundImage: `url(${company.cover_image_url || 'https://images.unsplash.com/photo-1565688527174-775059ac429c'})` }}
        data-testid="company-cover-image"
      >
        <div className="h-full bg-gradient-to-b from-transparent to-background/90"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-start gap-6">
              <img
                src={company.logo_url || 'https://images.unsplash.com/photo-1729830375022-b0248100c501'}
                alt={company.name}
                className="w-32 h-32 rounded-2xl object-cover border-4 border-background shadow-lg"
              />
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 
                    className="text-3xl font-bold text-foreground"
                    style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
                    data-testid="company-name"
                  >
                    {company.name}
                  </h1>
                  {company.is_verified && (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                      <Sparkles className="h-4 w-4" />
                      {t('verified')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-5 w-5" />
                    <span>{company.country}</span>
                  </div>
                  <div className="flex items-center gap-2 text-secondary">
                    <Star className="h-5 w-5 fill-current" />
                    <span className="font-semibold">{company.rating}</span>
                    <span className="text-sm text-muted-foreground">({company.reviews_count} {t('reviews')})</span>
                  </div>
                </div>
                <p className="text-muted-foreground mb-4">{company.description}</p>
                <div className="flex gap-4">
                  <Button variant="outline" className="rounded-full" data-testid="contact-email-button">
                    <Mail className="h-4 w-4 me-2" />
                    {company.contact_email}
                  </Button>
                  <Button variant="outline" className="rounded-full" data-testid="contact-phone-button">
                    <Phone className="h-4 w-4 me-2" />
                    {company.contact_phone}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <h2 
          className="text-2xl font-bold text-foreground mb-6"
          style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
        >
          {t('ourTrips')}
        </h2>

        {trips.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">{t('noResultsFound')}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {trips.map((trip) => (
              <Card 
                key={trip.id}
                className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover-lift"
                onClick={() => navigate(`/trips/${trip.id}`)}
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={trip.images[0] || 'https://images.unsplash.com/photo-1639232974699-d9110f0a803a'}
                    alt={trip.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-2">{trip.title}</h3>
                  <div className="flex items-center text-muted-foreground text-sm mb-4">
                    <MapPin className="h-4 w-4 me-1" />
                    <span>{trip.destination}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-primary">${trip.price}</span>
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

export default CompanyDetails;