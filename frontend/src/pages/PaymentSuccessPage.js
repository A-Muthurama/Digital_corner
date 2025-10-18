import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext, API } from '../App';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const PaymentSuccessPage = () => {
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [paymentStatus, setPaymentStatus] = useState('checking');
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (sessionId) {
      pollPaymentStatus();
    }
  }, [sessionId, attempts]);

  const pollPaymentStatus = async () => {
    const maxAttempts = 5;
    
    if (attempts >= maxAttempts) {
      setPaymentStatus('timeout');
      toast.error('Payment verification timed out. Please check your purchases.');
      return;
    }

    try {
      const response = await axios.get(`${API}/checkout/status/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.payment_status === 'paid') {
        setPaymentStatus('success');
        toast.success('Payment successful!');
      } else if (response.data.status === 'expired') {
        setPaymentStatus('expired');
        toast.error('Payment session expired');
      } else {
        // Continue polling
        setTimeout(() => {
          setAttempts(prev => prev + 1);
        }, 2000);
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
      setPaymentStatus('error');
      toast.error('Error verifying payment');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Card className="max-w-md w-full shadow-2xl">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            {paymentStatus === 'checking' && 'Processing Payment...'}
            {paymentStatus === 'success' && 'Payment Successful!'}
            {paymentStatus === 'expired' && 'Payment Expired'}
            {paymentStatus === 'timeout' && 'Verification Timeout'}
            {paymentStatus === 'error' && 'Payment Error'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          {paymentStatus === 'checking' && (
            <div className="flex flex-col items-center">
              <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mb-4" />
              <p className="text-gray-600">Verifying your payment...</p>
            </div>
          )}
          
          {paymentStatus === 'success' && (
            <div className="flex flex-col items-center">
              <CheckCircle className="w-16 h-16 text-green-600 mb-4" />
              <p className="text-gray-600 mb-6">Your purchase was successful! You can now download your product.</p>
              <div className="flex gap-4">
                <Button
                  data-testid="view-purchases-btn"
                  onClick={() => navigate('/buyer/dashboard')}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  View Purchases
                </Button>
                <Button
                  data-testid="continue-shopping-btn"
                  onClick={() => navigate('/marketplace')}
                  variant="outline"
                >
                  Continue Shopping
                </Button>
              </div>
            </div>
          )}

          {(paymentStatus === 'expired' || paymentStatus === 'timeout' || paymentStatus === 'error') && (
            <div className="flex flex-col items-center">
              <p className="text-gray-600 mb-6">
                {paymentStatus === 'expired' && 'Your payment session has expired. Please try again.'}
                {paymentStatus === 'timeout' && 'Payment verification timed out. Please check your email or purchases page.'}
                {paymentStatus === 'error' && 'There was an error verifying your payment. Please contact support if the issue persists.'}
              </p>
              <Button
                onClick={() => navigate('/marketplace')}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Back to Marketplace
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccessPage;