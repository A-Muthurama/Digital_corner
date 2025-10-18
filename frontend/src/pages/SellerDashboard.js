import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext, API } from '../App';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ShoppingBag, Package, DollarSign, TrendingUp } from 'lucide-react';
import UploadProductPage from './UploadProductPage';
import { toast } from 'sonner';
import axios from 'axios';

const SellerDashboard = () => {
  const navigate = useNavigate();
  const { user, token, logout } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState({ total_sales: 0, total_revenue: 0, orders: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
    fetchSales();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API}/my-products`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(response.data);
    } catch (error) {
      toast.error('Error fetching products');
    } finally {
      setLoading(false);
    }
  };

  const fetchSales = async () => {
    try {
      const response = await axios.get(`${API}/seller/sales`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSales(response.data);
    } catch (error) {
      console.error('Error fetching sales:', error);
    }
  };

  const handleUploadSuccess = () => {
    fetchProducts();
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
              data-testid="marketplace-seller-btn"
              variant="ghost"
              onClick={() => navigate('/marketplace')}
            >
              Marketplace
            </Button>
            <Button
              data-testid="logout-seller-btn"
              onClick={logout}
              variant="outline"
            >
              Logout
            </Button>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card data-testid="total-products-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Products</CardTitle>
              <Package className="w-5 h-5 text-indigo-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{products.length}</div>
            </CardContent>
          </Card>

          <Card data-testid="total-sales-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Sales</CardTitle>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{sales.total_sales}</div>
            </CardContent>
          </Card>

          <Card data-testid="total-revenue-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Revenue</CardTitle>
              <DollarSign className="w-5 h-5 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${sales.total_revenue.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="products" data-testid="products-tab">My Products</TabsTrigger>
            <TabsTrigger value="upload" data-testid="upload-tab">Upload New</TabsTrigger>
            <TabsTrigger value="sales" data-testid="sales-tab">Sales</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="mt-6">
            {loading ? (
              <div className="flex justify-center py-20">
                <div className="spinner"></div>
              </div>
            ) : products.length === 0 ? (
              <Card>
                <CardContent className="py-20 text-center">
                  <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-xl text-gray-600 mb-4">No products yet</p>
                  <Button
                    onClick={() => document.querySelector('[data-testid="upload-tab"]').click()}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    Upload Your First Product
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map(product => (
                  <Card key={product.id} data-testid={`seller-product-${product.id}`}>
                    <CardHeader>
                      <CardTitle className="line-clamp-2">{product.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 line-clamp-2 mb-4">{product.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-indigo-600">${product.price.toFixed(2)}</span>
                        <span className="text-sm text-gray-500">{product.downloads} downloads</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="upload" className="mt-6">
            <UploadProductPage onUploadSuccess={handleUploadSuccess} />
          </TabsContent>

          <TabsContent value="sales" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Sales</CardTitle>
              </CardHeader>
              <CardContent>
                {sales.orders.length === 0 ? (
                  <p className="text-gray-600 text-center py-10">No sales yet</p>
                ) : (
                  <div className="space-y-4">
                    {sales.orders.map((order, index) => (
                      <div
                        key={order.id || index}
                        data-testid={`sale-${order.id}`}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{order.product_title}</p>
                          <p className="text-sm text-gray-600">{order.buyer_email}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-indigo-600">${order.price.toFixed(2)}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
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

export default SellerDashboard;