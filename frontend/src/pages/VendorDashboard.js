import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { LayoutDashboard, Package, Calendar, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const VendorDashboard = () => {
  const { t, language } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [trips, setTrips] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || (user.role !== 'vendor' && user.role !== 'admin')) {
      navigate('/');
      return;
    }
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const companiesRes = await axios.get(`${API}/companies`);
      const userCompany = companiesRes.data.find(c => c.owner_id === user.id);
      setCompany(userCompany);

      if (userCompany) {
        const [tripsRes, bookingsRes] = await Promise.all([
          axios.get(`${API}/trips?company_id=${userCompany.id}`),
          axios.get(`${API}/bookings`)
        ]);
        setTrips(tripsRes.data);
        setBookings(bookingsRes.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
    setLoading(false);
  };

  const calculateTotalRevenue = () => {
    return bookings
      .filter(b => b.payment_status === 'paid')
      .reduce((sum, b) => sum + b.total_amount, 0)
      .toFixed(2);
  };

  const getPendingBookingsCount = () => {
    return bookings.filter(b => b.status === 'pending').length;
  };

  const getConfirmedBookingsCount = () => {
    return bookings.filter(b => b.status === 'confirmed').length;
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><p>{t('loading')}</p></div>;
  }

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-12 text-center">
            <h2 className="text-2xl font-bold mb-4">{language === 'ar' ? 'إنشاء شركة' : 'Create Company'}</h2>
            <p className="text-muted-foreground mb-6">
              {language === 'ar' ? 'يجب إنشاء شركة أولاً' : 'You need to create a company first'}
            </p>
            <Button onClick={() => navigate('/create-company')} className="rounded-full">
              {language === 'ar' ? 'إنشاء شركة' : 'Create Company'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 
            className="text-4xl font-bold text-foreground"
            style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
            data-testid="dashboard-title"
          >
            {t('dashboard')}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card data-testid="total-revenue-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t('totalRevenue')}</p>
                  <p className="text-3xl font-bold text-primary">${calculateTotalRevenue()}</p>
                </div>
                <DollarSign className="h-10 w-10 text-secondary" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="total-trips-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t('trips')}</p>
                  <p className="text-3xl font-bold text-primary">{trips.length}</p>
                </div>
                <Package className="h-10 w-10 text-secondary" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="pending-bookings-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t('pendingBookings')}</p>
                  <p className="text-3xl font-bold text-primary">{getPendingBookingsCount()}</p>
                </div>
                <Calendar className="h-10 w-10 text-secondary" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="confirmed-bookings-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t('confirmedBookings')}</p>
                  <p className="text-3xl font-bold text-primary">{getConfirmedBookingsCount()}</p>
                </div>
                <LayoutDashboard className="h-10 w-10 text-secondary" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="trips" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="trips" data-testid="trips-tab">{t('manageTrips')}</TabsTrigger>
            <TabsTrigger value="bookings" data-testid="bookings-tab">{t('manageBookings')}</TabsTrigger>
          </TabsList>

          <TabsContent value="trips" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>{t('trips')}</CardTitle>
                  <Button className="rounded-full" data-testid="create-trip-button">
                    {t('newTrip')}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {trips.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">{t('noResultsFound')}</p>
                ) : (
                  <div className="space-y-4">
                    {trips.map((trip, index) => (
                      <div key={trip.id} className="flex justify-between items-center p-4 border rounded-lg" data-testid={`trip-item-${index}`}>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg">{trip.title}</h3>
                          <p className="text-sm text-muted-foreground">{trip.destination} • {trip.duration_days} {t('days')}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary">${trip.price}</p>
                            <p className="text-xs text-muted-foreground">{trip.available_slots} {t('availableSlots')}</p>
                          </div>
                          <Button variant="outline" size="sm" className="rounded-full">{t('edit')}</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bookings" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('manageBookings')}</CardTitle>
              </CardHeader>
              <CardContent>
                {bookings.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">{t('noResultsFound')}</p>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking, index) => (
                      <div key={booking.id} className="flex justify-between items-center p-4 border rounded-lg" data-testid={`booking-item-${index}`}>
                        <div className="flex-1">
                          <h3 className="font-bold">#{booking.id.substring(0, 8)}</h3>
                          <p className="text-sm text-muted-foreground">
                            {booking.participants_count} {t('participants')} • ${booking.total_amount}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={booking.status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                            {t(booking.status)}
                          </Badge>
                          {booking.status === 'pending' && (
                            <Button size="sm" variant="outline" className="rounded-full">{t('approve')}</Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default VendorDashboard;