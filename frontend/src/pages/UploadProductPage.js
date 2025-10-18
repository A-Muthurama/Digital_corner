import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext, API } from '../App';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ShoppingBag, Upload, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const UploadProductPage = ({ onUploadSuccess }) => {
  const { token } = useContext(AuthContext);
  const [productData, setProductData] = useState({
    title: '',
    description: '',
    category: 'documents',
    price: ''
  });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', productData.title);
      formData.append('description', productData.description);
      formData.append('category', productData.category);
      formData.append('price', productData.price);
      formData.append('file', file);

      await axios.post(`${API}/products`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Product uploaded successfully!');
      setProductData({ title: '', description: '', category: 'documents', price: '' });
      setFile(null);
      onUploadSuccess();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error uploading product');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Upload New Product</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Product Title</Label>
            <Input
              id="title"
              data-testid="product-title-input"
              value={productData.title}
              onChange={(e) => setProductData({ ...productData, title: e.target.value })}
              placeholder="E.g., Premium UI Design Kit"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              data-testid="product-description-input"
              value={productData.description}
              onChange={(e) => setProductData({ ...productData, description: e.target.value })}
              placeholder="Describe your product in detail..."
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={productData.category}
              onValueChange={(value) => setProductData({ ...productData, category: value })}
            >
              <SelectTrigger id="category" data-testid="product-category-select">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="documents">Documents & PDFs</SelectItem>
                <SelectItem value="designs">Designs & Templates</SelectItem>
                <SelectItem value="photos">Photos & Images</SelectItem>
                <SelectItem value="videos">Videos & Animations</SelectItem>
                <SelectItem value="code">Code & Scripts</SelectItem>
                <SelectItem value="audio">Audio & Music</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price (USD)</Label>
            <Input
              id="price"
              data-testid="product-price-input"
              type="number"
              step="0.01"
              min="0.01"
              value={productData.price}
              onChange={(e) => setProductData({ ...productData, price: e.target.value })}
              placeholder="9.99"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">Upload File</Label>
            <Input
              id="file"
              data-testid="product-file-input"
              type="file"
              onChange={handleFileChange}
              required
            />
            {file && (
              <p className="text-sm text-gray-600">
                Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </p>
            )}
          </div>

          <Button
            type="submit"
            data-testid="upload-product-btn"
            disabled={uploading}
            className="w-full bg-indigo-600 hover:bg-indigo-700"
          >
            {uploading ? 'Uploading...' : 'Upload Product'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default UploadProductPage;