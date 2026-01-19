import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { XCircle } from 'lucide-react';

const PaymentCancel = () => {
  const { t } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center px-4" data-testid="payment-cancel-page">
      <Card className="w-full max-w-md">
        <CardContent className="p-12 text-center">
          <XCircle className="h-16 w-16 mx-auto mb-6 text-red-500" />
          <h2 className="text-2xl font-bold mb-2">{t('paymentFailed')}</h2>
          <p className="text-muted-foreground mb-8">
            {t('language') === 'ar' ? 'تم إلغاء عملية الدفع' : 'Your payment was cancelled'}
          </p>
          <div className="space-y-3">
            <Button 
              onClick={() => navigate(-1)} 
              className="w-full rounded-full"
              data-testid="try-again-button"
            >
              {t('language') === 'ar' ? 'حاول مرة أخرى' : 'Try Again'}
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
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentCancel;