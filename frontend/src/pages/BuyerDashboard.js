import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext, API } from '../App';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ShoppingBag, Download, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BuyerDashboard = () => {
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const paidOrders = response.data.filter(order => order.payment_status === 'paid');
      setOrders(paidOrders);
    } catch (error) {
      toast.error('Error fetching orders');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (productId) => {
    try {
      const response = await axios.get(`${API}/products/${productId}/download`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const { file_data, file_name, file_type } = response.data;
      const byteCharacters = atob(file_data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: file_type });
      
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = file_name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Download started!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error downloading product');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
            <ShoppingBag className="w-8 h-8 text-indigo-600" />
            <span className="text-2xl font-bold text-gray-900">Digital Corner</span>
          </div>
          <nav className="flex items-center space-x-4">
            <Button
              data-testid="marketplace-buyer-btn"
              variant="ghost"
              onClick={() => navigate('/marketplace')}
            >
              Marketplace
            </Button>
            <Button
              data-testid="logout-buyer-btn"
              onClick={logout}
              variant="outline"
            >
              Logout
            </Button>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">My Purchases</h1>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="spinner"></div>
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="py-20 text-center">
              <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl text-gray-600 mb-4">No purchases yet</p>
              <Button
                onClick={() => navigate('/marketplace')}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Browse Marketplace
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map(order => (
              <Card key={order.id} data-testid={`order-${order.id}`}>
                <CardHeader>
                  <CardTitle className="line-clamp-2">{order.product_title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-indigo-600">${order.price.toFixed(2)}</span>
                    <span className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                      Paid
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    {new Date(order.completed_at || order.created_at).toLocaleDateString()}
                  </div>
                  <Button
                    data-testid={`download-order-${order.id}-btn`}
                    onClick={() => handleDownload(order.product_id)}
                    className="w-full bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BuyerDashboard;