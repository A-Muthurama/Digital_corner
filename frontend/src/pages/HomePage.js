import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { Button } from '../components/ui/button';
import { ShoppingBag, Upload, Star, Shield, Zap, ArrowRight } from 'lucide-react';

const HomePage = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="w-8 h-8 text-indigo-600" />
            <span className="text-2xl font-bold text-gray-900">Digital Corner</span>
          </div>
          <nav className="flex items-center space-x-6">
            {user ? (
              <>
                <Button
                  data-testid="marketplace-nav-btn"
                  variant="ghost"
                  onClick={() => navigate('/marketplace')}
                  className="text-gray-700 hover:text-indigo-600"
                >
                  Marketplace
                </Button>
                {user.role?.seller && (
                  <Button
                    data-testid="seller-dashboard-nav-btn"
                    variant="ghost"
                    onClick={() => navigate('/seller/dashboard')}
                    className="text-gray-700 hover:text-indigo-600"
                  >
                    Seller Dashboard
                  </Button>
                )}
                <Button
                  data-testid="buyer-dashboard-nav-btn"
                  variant="ghost"
                  onClick={() => navigate('/buyer/dashboard')}
                  className="text-gray-700 hover:text-indigo-600"
                >
                  My Purchases
                </Button>
                <Button
                  data-testid="logout-btn"
                  onClick={logout}
                  variant="outline"
                  className="border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  data-testid="login-nav-btn"
                  onClick={() => navigate('/auth')}
                  variant="ghost"
                  className="text-gray-700 hover:text-indigo-600"
                >
                  Login
                </Button>
                <Button
                  data-testid="signup-nav-btn"
                  onClick={() => navigate('/auth?tab=signup')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  Get Started
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="fade-in">
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Buy & Sell
                <span className="block gradient-text">Digital Products</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Your marketplace for premium digital assets. From design templates to code snippets, find everything you need to bring your projects to life.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  data-testid="explore-marketplace-btn"
                  onClick={() => navigate('/marketplace')}
                  size="lg"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white btn-hover group"
                >
                  Explore Marketplace
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button
                  data-testid="start-selling-btn"
                  onClick={() => navigate('/auth?tab=signup')}
                  size="lg"
                  variant="outline"
                  className="border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                >
                  Start Selling
                </Button>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1677693972403-db681288b5da?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwbWFya2V0cGxhY2V8ZW58MHx8fHwxNzYwNzcyNDI4fDA&ixlib=rb-4.1.0&q=85"
                alt="Digital marketplace"
                className="rounded-2xl shadow-2xl card-hover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose Digital Corner?</h2>
            <p className="text-xl text-gray-600">Everything you need for digital commerce</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-xl bg-gradient-to-br from-purple-50 to-indigo-50 card-hover" data-testid="feature-secure-payments">
              <div className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center mb-6">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Secure Payments</h3>
              <p className="text-gray-600 leading-relaxed">Integrated with Stripe for safe and secure transactions. Your data is always protected.</p>
            </div>
            <div className="p-8 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 card-hover" data-testid="feature-instant-delivery">
              <div className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center mb-6">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Instant Delivery</h3>
              <p className="text-gray-600 leading-relaxed">Download your purchases immediately after payment. No waiting, no delays.</p>
            </div>
            <div className="p-8 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 card-hover" data-testid="feature-quality-assured">
              <div className="w-14 h-14 bg-amber-600 rounded-full flex items-center justify-center mb-6">
                <Star className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Quality Assured</h3>
              <p className="text-gray-600 leading-relaxed">Verified sellers and authentic reviews help you make informed decisions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-12 shadow-2xl">
            <h2 className="text-4xl font-bold text-white mb-4">Ready to Get Started?</h2>
            <p className="text-xl text-indigo-100 mb-8">Join thousands of creators buying and selling digital products</p>
            <Button
              data-testid="join-now-btn"
              onClick={() => navigate('/auth?tab=signup')}
              size="lg"
              className="bg-white text-indigo-600 hover:bg-gray-100 btn-hover"
            >
              Join Now - It's Free
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <ShoppingBag className="w-6 h-6" />
            <span className="text-xl font-bold">Digital Corner</span>
          </div>
          <p className="text-gray-400">Your trusted marketplace for digital products</p>
          <p className="text-gray-500 text-sm mt-4">© 2025 Digital Corner. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;