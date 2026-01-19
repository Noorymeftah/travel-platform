import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { MapPin, Calendar, Users, Star, Clock, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const TripDetails = () => {
  const { id } = useParams();
  const { t, language } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [company, setCompany] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    participants_count: 1,
    customer_notes: ''
  });
  const [bookingOpen, setBookingOpen] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    fetchTripDetails();
  }, [id]);

  const fetchTripDetails = async () => {
    try {
      const tripRes = await axios.get(`${API}/trips/${id}`);
      setTrip(tripRes.data);

      const companyRes = await axios.get(`${API}/companies/${tripRes.data.company_id}`);
      setCompany(companyRes.data);

      const reviewsRes = await axios.get(`${API}/reviews/trip/${id}`);
      setReviews(reviewsRes.data);
    } catch (error) {
      console.error('Error fetching trip details:', error);
      toast.error(t('error'));
    }
    setLoading(false);
  };

  const handleBooking = async () => {
    if (!user) {
      toast.error(language === 'ar' ? 'يرجى تسجيل الدخول أولاً' : 'Please login first');
      navigate('/login');
      return;
    }

    try {
      setProcessingPayment(true);
      
      const totalAmount = trip.price * bookingData.participants_count;
      
      const bookingRes = await axios.post(`${API}/bookings`, {
        trip_id: trip.id,
        participants_count: bookingData.participants_count,
        total_amount: totalAmount,
        customer_notes: bookingData.customer_notes
      });

      const booking = bookingRes.data;

      const originUrl = window.location.origin;
      const paymentRes = await axios.post(
        `${API}/payments/create-checkout?booking_id=${booking.id}&origin_url=${originUrl}`
      );

      window.location.href = paymentRes.data.url;
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error(error.response?.data?.detail || t('error'));
      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">{t('loading')}</p>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">{t('noResultsFound')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="aspect-video mb-8 rounded-2xl overflow-hidden" data-testid="trip-main-image">
              <img
                src={trip.images[0] || 'https://images.unsplash.com/photo-1639232974699-d9110f0a803a'}
                alt={trip.title}
                className="w-full h-full object-cover"
              />
            </div>

            {trip.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4 mb-8">
                {trip.images.slice(1, 5).map((img, index) => (
                  <div key={index} className="aspect-square rounded-lg overflow-hidden">
                    <img src={img} alt={`${trip.title} ${index + 2}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            <h1 
              className="text-4xl font-bold text-foreground mb-4"
              style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
              data-testid="trip-title"
            >
              {language === 'ar' && trip.title_ar ? trip.title_ar : trip.title}
            </h1>

            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-5 w-5" />
                <span>{language === 'ar' && trip.destination_ar ? trip.destination_ar : trip.destination}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-5 w-5" />
                <span>{trip.duration_days} {t('days')}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-5 w-5" />
                <span>{trip.available_slots} {t('availableSlots')}</span>
              </div>
              <div className="flex items-center gap-2 text-secondary">
                <Star className="h-5 w-5 fill-current" />
                <span className="font-semibold">{trip.rating || 0}</span>
                <span className="text-sm text-muted-foreground">({trip.reviews_count})</span>
              </div>
            </div>

            <Card className="mb-8">
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}>
                  {language === 'ar' ? 'الوصف' : 'Description'}
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {language === 'ar' && trip.description_ar ? trip.description_ar : trip.description}
                </p>
              </CardContent>
            </Card>

            {trip.included_services && trip.included_services.length > 0 && (
              <Card className="mb-8">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}>
                    {t('included')}
                  </h2>
                  <ul className="space-y-3">
                    {trip.included_services.map((service, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Check className="h-4 w-4 text-primary" />
                        </div>
                        <span className="text-muted-foreground">{service}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {company && (
              <Card 
                className="mb-8 cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => navigate(`/companies/${company.id}`)}
              >
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}>
                    {language === 'ar' ? 'عن الشركة' : 'About the Company'}
                  </h2>
                  <div className="flex items-center gap-4">
                    <img
                      src={company.logo_url || 'https://images.unsplash.com/photo-1729830375022-b0248100c501'}
                      alt={company.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="text-lg font-bold">{company.name}</h3>
                      <p className="text-sm text-muted-foreground">{company.country}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24" data-testid="booking-card">
              <CardContent className="p-6">
                <div className="mb-6">
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-4xl font-bold text-primary">${trip.price}</span>
                    <span className="text-muted-foreground">/ {t('perPerson')}</span>
                  </div>
                </div>

                <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full rounded-full py-6 text-lg"
                      disabled={trip.available_slots === 0}
                      data-testid="book-now-button"
                    >
                      {trip.available_slots === 0 ? (language === 'ar' ? 'لا توجد أماكن' : 'Fully Booked') : t('bookNow')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t('bookingDetails')}</DialogTitle>
                      <DialogDescription>
                        {language === 'ar' ? 'أكمل تفاصيل الحجز' : 'Complete your booking details'}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label htmlFor="participants">{t('participants')}</Label>
                        <Input
                          id="participants"
                          type="number"
                          min="1"
                          max={trip.available_slots}
                          value={bookingData.participants_count}
                          onChange={(e) => setBookingData({ ...bookingData, participants_count: parseInt(e.target.value) || 1 })}
                          data-testid="participants-input"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="notes">{language === 'ar' ? 'ملاحظات' : 'Notes'} ({t('optional')})</Label>
                        <Input
                          id="notes"
                          value={bookingData.customer_notes}
                          onChange={(e) => setBookingData({ ...formData, customer_notes: e.target.value })}
                          className="mt-1"
                        />
                      </div>
                      <div className="border-t pt-4">
                        <div className="flex justify-between mb-2">
                          <span className="text-muted-foreground">{t('price')}:</span>
                          <span className="font-semibold">${trip.price}</span>
                        </div>
                        <div className="flex justify-between mb-2">
                          <span className="text-muted-foreground">{t('participants')}:</span>
                          <span className="font-semibold">{bookingData.participants_count}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold">
                          <span>{t('totalAmount')}:</span>
                          <span className="text-primary">${(trip.price * bookingData.participants_count).toFixed(2)}</span>
                        </div>
                      </div>
                      <Button
                        onClick={handleBooking}
                        className="w-full rounded-full"
                        disabled={processingPayment}
                        data-testid="confirm-booking-button"
                      >
                        {processingPayment ? t('loading') : t('confirmBooking')}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <div className="mt-6 space-y-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    <span>{language === 'ar' ? 'حجز فوري' : 'Instant booking'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    <span>{language === 'ar' ? 'دفع آمن' : 'Secure payment'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    <span>{language === 'ar' ? 'دعم 24/7' : '24/7 support'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripDetails;