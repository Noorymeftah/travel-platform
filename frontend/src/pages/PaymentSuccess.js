import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { CheckCircle, Loader } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PaymentSuccess = () => {
  const { t } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [checking, setChecking] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (sessionId) {
      checkPaymentStatus(sessionId);
    }
  }, [searchParams]);

  const checkPaymentStatus = async (sessionId) => {
    let attempts = 0;
    const maxAttempts = 5;
    
    const pollStatus = async () => {
      try {
        const response = await axios.get(`${API}/payments/status/${sessionId}`);
        setPaymentStatus(response.data);
        
        if (response.data.payment_status === 'paid' || attempts >= maxAttempts) {
          setChecking(false);
        } else {
          attempts++;
          setTimeout(pollStatus, 2000);
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
        setChecking(false);
      }
    };
    
    pollStatus();
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" data-testid="payment-success-page">
      <Card className="w-full max-w-md">
        <CardContent className="p-12 text-center">
          {checking ? (
            <>
              <Loader className="h-16 w-16 mx-auto mb-6 text-primary animate-spin" />
              <h2 className="text-2xl font-bold mb-2">{t('loading')}</h2>
              <p className="text-muted-foreground">{t('loading')}</p>
            </>
          ) : (
            <>
              <CheckCircle className="h-16 w-16 mx-auto mb-6 text-green-500" />
              <h2 className="text-2xl font-bold mb-2">{t('paymentSuccess')}</h2>
              <p className="text-muted-foreground mb-8">
                {paymentStatus?.amount_total && `$${(paymentStatus.amount_total / 100).toFixed(2)}`}
              </p>
              <div className="space-y-3">
                <Button 
                  onClick={() => navigate('/bookings')} 
                  className="w-full rounded-full"
                  data-testid="view-bookings-button"
                >
                  {t('myTrips')}
                </Button>
                <Button 
                  onClick={() => navigate('/')} 
                  variant="outline"
                  className="w-full rounded-full"
                  data-testid="back-home-button"
                >
                  {t('backToHome')}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;