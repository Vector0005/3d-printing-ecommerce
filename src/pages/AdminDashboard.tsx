import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Bell,
  Settings,
  Search,
  Plus,
  ExternalLink,
  Menu,
  X,
  Eye,
  Edit,
  Trash2,
  Filter,
  Download
} from 'lucide-react';
import { Button, Card, Input, Badge } from '../components/ui';
import { productApi, customerApi, adminApi, uploadApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  totalProducts: number;
  pendingOrders: number;
  lowStockItems: number;
}

interface RecentOrder {
  id: string;
  customer: string;
  product: string;
  amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  date: string;
}

interface TopProduct {
  id: string;
  name: string;
  sales: number;
  revenue: number;
  image: string;
}

const AdminDashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    material: '',
    stock: '',
    printTime: '',
    difficulty: ''
  });
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  // Fetch products from API
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await productApi.getProducts();
      if (response.success && response.data) {
        setProducts(response.data.products || response.data);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories from API
  const fetchCategories = async () => {
    try {
      const response = await productApi.getCategories();
      if (response.success && response.data) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  // Fetch customers from API
  const fetchCustomers = async () => {
    try {
      const response = await customerApi.getCustomers();
      if (response.success && response.data) {
        setCustomers(response.data.users || response.data);
      }
    } catch (error) {
      console.error('Failed to fetch customers:', error);
      toast.error('Failed to load customers');
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchCustomers();
    fetchDashboardStats();
  }, []);

  // Handle product form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate required fields
    const requiredFields = {
      name: 'Product Name',
      description: 'Description', 
      price: 'Price',
      categoryId: 'Category',
      material: 'Material',
      stock: 'Stock Quantity',
      printTime: 'Print Time',
      difficulty: 'Difficulty Level'
    };
    
    const missingFields = [];
    for (const [field, label] of Object.entries(requiredFields)) {
      if (!productForm[field as keyof typeof productForm] || productForm[field as keyof typeof productForm].toString().trim() === '') {
        missingFields.push(label);
      }
    }
    
    if (missingFields.length > 0) {
      toast.error(`Please fill in all required fields: ${missingFields.join(', ')}`);
      setIsSubmitting(false);
      return;
    }
    
    // Validate numeric fields
    if (isNaN(parseFloat(productForm.price)) || parseFloat(productForm.price) <= 0) {
      toast.error('Please enter a valid price greater than 0');
      setIsSubmitting(false);
      return;
    }
    
    if (isNaN(parseInt(productForm.stock)) || parseInt(productForm.stock) < 0) {
      toast.error('Please enter a valid stock quantity (0 or greater)');
      setIsSubmitting(false);
      return;
    }
    
    if (isNaN(parseInt(productForm.categoryId))) {
      toast.error('Please select a valid category');
      setIsSubmitting(false);
      return;
    }
    
    console.log('Form submitted with data:', productForm);
    console.log('Current user:', user);
    console.log('Is authenticated:', isAuthenticated);
    
    try {
      const productData = {
        name: productForm.name,
        description: productForm.description,
        price: parseFloat(productForm.price),
        categoryId: parseInt(productForm.categoryId),
        material: productForm.material,
        printTime: productForm.printTime,
        difficulty: productForm.difficulty,
        stockQuantity: parseInt(productForm.stock) || 0,
        images: uploadedImages
      };
      
      console.log('Processed product data:', productData);
      
      if (selectedItem && selectedItem.type === 'product') {
        // Update existing product
        await productApi.updateProduct(selectedItem.id, productData);
        toast.success('Product updated successfully!');
      } else {
        // Create new product
        await productApi.createProduct(productData);
        toast.success('Product created successfully!');
      }
      
      setShowAddProductModal(false);
      clearProductForm();
      setSelectedItem(null);
      // Refresh products list
      fetchProducts();
    } catch (error: any) {
      console.error('Product submission error:', error);
      const action = selectedItem && selectedItem.type === 'product' ? 'update' : 'create';
      toast.error(error.response?.data?.message || `Failed to ${action} product`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Dashboard stats - fetched from real API
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    totalProducts: 0,
    pendingOrders: 0,
    lowStockItems: 0
  });

  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);

  // Fetch dashboard analytics from API
  const fetchDashboardStats = async () => {
    try {
      const ordersResponse = await adminApi.getAllOrders({ page: 1, limit: 5 });
      
      if (ordersResponse.success && ordersResponse.data) {
        const orders = ordersResponse.data.orders || [];
        const orderStats = ordersResponse.data.stats || {};
        
        // Transform orders to match RecentOrder interface
        const transformedOrders = orders.map((order: any) => ({
          id: order.orderNumber || order.id,
          customer: `${order.user?.firstName || ''} ${order.user?.lastName || ''}`.trim() || order.user?.email || 'Unknown',
          product: order.items?.[0]?.product?.name || 'Multiple Items',
          amount: parseFloat(order.total || 0),
          status: order.status?.toLowerCase() || 'pending',
          date: new Date(order.createdAt).toISOString().split('T')[0]
        }));
        
        setRecentOrders(transformedOrders);
        
        // Update stats with real data from orders endpoint
        setStats(prev => ({
          ...prev,
          totalOrders: orderStats.totalOrders || 0,
          totalRevenue: orderStats.totalRevenue || 0,
          pendingOrders: orderStats.pendingOrders || 0,
          totalProducts: products.length,
          totalCustomers: customers.length
        }));
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      // Keep existing stats or set defaults
      setStats(prev => ({
        ...prev,
        totalProducts: products.length,
        totalCustomers: customers.length
      }));
    }
  };

  // Update stats when products or customers change
  useEffect(() => {
    setStats(prev => ({
      ...prev,
      totalProducts: products.length,
      totalCustomers: customers.length
    }));
  }, [products, customers]);

  // Remove dummy topProducts - we'll use real products data

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3, badge: null },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, badge: stats.pendingOrders },
    { id: 'products', label: 'Products', icon: Package, badge: stats.lowStockItems },
    { id: 'customers', label: 'Customers', icon: Users, badge: null },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp, badge: null },
    { id: 'settings', label: 'Settings', icon: Settings, badge: null }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Helper function to clear product form
  const clearProductForm = () => {
    setProductForm({
      name: '',
      description: '',
      price: '',
      stock: '',
      categoryId: '',
      material: '',
      printTime: '',
      difficulty: ''
    });
    setUploadedImages([]);
  };

  // Handle image upload
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploadingImages(true);
    try {
      const response = await uploadApi.uploadImages(files);
      const uploadedFiles = response.data?.files || [];
      const imageUrls = uploadedFiles.map((file: any) => `http://localhost:5000/uploads/${file.filename}`);
      setUploadedImages(prev => [...prev, ...imageUrls]);
      toast.success(`${files.length} image(s) uploaded successfully!`);
    } catch (error: any) {
      console.error('Image upload error:', error);
      toast.error(error.response?.data?.message || 'Failed to upload images');
    } finally {
      setUploadingImages(false);
    }
  };

  // Remove uploaded image
  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  // Action handlers
  const handleAddProduct = () => {
    // Clear the form for new product
    clearProductForm();
    setSelectedItem(null);
    setShowAddProductModal(true);
  };

  const handleAddOrder = () => {
    setShowAddOrderModal(true);
  };

  const handleAddCustomer = () => {
    setShowAddCustomerModal(true);
  };

  const handleEditOrder = (order: any) => {
    setSelectedItem({ ...order, type: 'order' });
    setShowAddOrderModal(true);
  };

  const handleDeleteOrder = (order: any) => {
    setSelectedItem({ ...order, type: 'order' });
    setShowDeleteConfirm(true);
  };

  const handleEditCustomer = (customer: any) => {
    setSelectedItem({ ...customer, type: 'customer' });
    setShowAddCustomerModal(true);
  };

  const handleDeleteCustomer = (customer: any) => {
    setSelectedItem({ ...customer, type: 'customer' });
    setShowDeleteConfirm(true);
  };

  const handleFilter = (type: string) => {
    toast.info(`Filter functionality for ${type} coming soon!`);
  };

  const handleExport = (type: string) => {
    toast.info(`Export functionality for ${type} coming soon!`);
  };

  const handleEdit = (item: any, type: string) => {
    setSelectedItem({ ...item, type });
    if (type === 'product') {
      // Populate the form with the selected product's data
      setProductForm({
        name: item.name || '',
        description: item.description || '',
        price: item.price?.toString() || '',
        stock: item.stockQuantity?.toString() || '',
        categoryId: item.categoryId?.toString() || '',
        material: item.material || '',
        printTime: item.printTime || '',
        difficulty: item.difficulty || ''
      });
      setShowAddProductModal(true);
    } else if (type === 'order') {
      setShowAddOrderModal(true);
    } else if (type === 'customer') {
      setShowAddCustomerModal(true);
    }
  };

  const handleView = (item: any) => {
    alert(`Viewing details for: ${item.name || item.customer || item.id}`);
  };

  const handleDelete = (item: any) => {
    setSelectedItem(item);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!selectedItem) return;
    
    try {
      if (selectedItem.type === 'customer') {
        await customerApi.deleteCustomer(selectedItem.id);
        toast.success('Customer deleted successfully!');
        fetchCustomers(); // Refresh customer list
      } else if (selectedItem.type === 'product') {
        await productApi.deleteProduct(selectedItem.id);
        toast.success('Product deleted successfully!');
        fetchProducts(); // Refresh product list
      } else {
        toast.info('Delete functionality for this item type coming soon!');
      }
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete item');
    } finally {
      setShowDeleteConfirm(false);
      setSelectedItem(null);
    }
  };



  const handleSaveSettings = () => {
    alert('Settings saved successfully!');
  };

  const handleViewSite = () => {
    window.open('/', '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white shadow-lg transition-all duration-300 flex flex-col`}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-gray-900">3D Print Admin</span>
              </div>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1"
            >
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                {sidebarOpen && (
                  <>
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge && (
                      <Badge variant="error" className="text-xs">
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">
                {sidebarItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              
              {/* Quick Actions */}
              <Button size="sm" className="flex items-center space-x-2" onClick={handleAddProduct}>
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </Button>
              
              <Button variant="outline" size="sm" className="flex items-center space-x-2" onClick={handleViewSite}>
                <ExternalLink className="w-4 h-4" />
                <span>View Site</span>
              </Button>
              
              {/* Notifications */}
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="w-5 h-5" />
                <Badge variant="error" className="absolute -top-1 -right-1 w-5 h-5 text-xs p-0 flex items-center justify-center">
                  3
                </Badge>
              </Button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Orders</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalOrders.toLocaleString()}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <ShoppingCart className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600">+12% from last month</span>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                      <p className="text-3xl font-bold text-gray-900">${stats.totalRevenue.toLocaleString()}</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600">Revenue growth</span>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Customers</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalCustomers.toLocaleString()}</p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600">Customer growth</span>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Products</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
                    </div>
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Package className="w-6 h-6 text-orange-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <span className="text-sm text-gray-600">{stats.lowStockItems} items low stock</span>
                  </div>
                </Card>
              </div>

              {/* Charts and Tables */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Orders */}
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
                    <Button variant="outline" size="sm">
                      View All
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {recentOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-gray-900">{order.id}</p>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{order.customer}</p>
                          <p className="text-sm text-gray-500">{order.product}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">${order.amount}</p>
                          <p className="text-sm text-gray-500">{order.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Top Products */}
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Top Products</h3>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {products.slice(0, 5).map((product) => (
                      <div key={product.id} className="flex items-center space-x-4">
                        <img
                          src={product.images?.[0]?.url || '/api/placeholder/48/48'}
                          alt={product.name}
                          className="w-12 h-12 rounded-lg object-cover bg-gray-200"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-600">{product.stockQuantity || 0} in stock</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">${product.price?.toLocaleString() || '0'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button size="sm" className="flex items-center space-x-2" onClick={() => handleFilter('orders')}>
                    <Filter className="w-4 h-4" />
                    <span>Filter</span>
                  </Button>
                  <Button variant="outline" size="sm" className="flex items-center space-x-2" onClick={() => handleExport('orders')}>
                    <Download className="w-4 h-4" />
                    <span>Export</span>
                  </Button>
                </div>
                <Button size="sm" className="flex items-center space-x-2" onClick={handleAddOrder}>
                  <Plus className="w-4 h-4" />
                  <span>New Order</span>
                </Button>
              </div>
              
              <Card className="p-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Order ID</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Product</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Amount</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((order) => (
                        <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium text-gray-900">{order.id}</td>
                          <td className="py-3 px-4 text-gray-600">{order.customer}</td>
                          <td className="py-3 px-4 text-gray-600">{order.product}</td>
                          <td className="py-3 px-4 font-semibold text-gray-900">${order.amount}</td>
                          <td className="py-3 px-4">
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{order.date}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <Button variant="ghost" size="sm" onClick={() => handleView(order)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleEdit(order, 'order')}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDeleteOrder(order)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button size="sm" className="flex items-center space-x-2" onClick={() => handleFilter('products')}>
                    <Filter className="w-4 h-4" />
                    <span>Filter</span>
                  </Button>
                  <Button variant="outline" size="sm" className="flex items-center space-x-2" onClick={() => handleExport('products')}>
                    <Download className="w-4 h-4" />
                    <span>Export</span>
                  </Button>
                </div>
                <Button size="sm" className="flex items-center space-x-2" onClick={handleAddProduct}>
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </Button>
              </div>
              
              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="text-gray-500">Loading products...</div>
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                  <p className="text-gray-500 mb-4">Get started by creating your first product.</p>
                  <Button onClick={handleAddProduct}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Product
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <Card key={product.id} className="p-6">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-16 h-16 rounded-lg bg-gray-200 flex items-center justify-center">
                          {product.images && product.images.length > 0 ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-16 h-16 rounded-lg object-cover"
                            />
                          ) : (
                            <Package className="w-8 h-8 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{product.name}</h3>
                          <p className="text-sm text-gray-600">{product.category || 'Uncategorized'}</p>
                          <p className="text-sm text-gray-500">{product.material} • {product.difficulty}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-2xl font-bold text-gray-900">${product.price}</span>
                        <Badge variant={product.stockQuantity > 0 ? "success" : "error"}>
                          {product.stockQuantity > 0 ? `${product.stockQuantity} in stock` : 'Out of stock'}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEdit(product, 'product')}>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleView(product)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(product)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Customers Tab */}
          {activeTab === 'customers' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button size="sm" className="flex items-center space-x-2" onClick={() => handleFilter('customers')}>
                    <Filter className="w-4 h-4" />
                    <span>Filter</span>
                  </Button>
                  <Button variant="outline" size="sm" className="flex items-center space-x-2" onClick={() => handleExport('customers')}>
                    <Download className="w-4 h-4" />
                    <span>Export</span>
                  </Button>
                </div>
                <Button size="sm" className="flex items-center space-x-2" onClick={handleAddCustomer}>
                  <Plus className="w-4 h-4" />
                  <span>Add Customer</span>
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Customers</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalCustomers}</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                </Card>
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">New This Month</p>
                      <p className="text-3xl font-bold text-gray-900">127</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                </Card>
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Active Customers</p>
                      <p className="text-3xl font-bold text-gray-900">756</p>
                    </div>
                    <Users className="w-8 h-8 text-purple-600" />
                  </div>
                </Card>
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Avg. Order Value</p>
                      <p className="text-3xl font-bold text-gray-900">$72</p>
                    </div>
                    <DollarSign className="w-8 h-8 text-orange-600" />
                  </div>
                </Card>
              </div>
              
              <Card className="p-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Email</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Orders</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Total Spent</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.length > 0 ? (
                        customers.map((customer) => (
                          <tr key={customer.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4 font-medium text-gray-900">
                              {customer.firstName} {customer.lastName}
                            </td>
                            <td className="py-3 px-4 text-gray-600">{customer.email}</td>
                            <td className="py-3 px-4 text-gray-600">{customer.orders?.length || 0}</td>
                            <td className="py-3 px-4 font-semibold text-gray-900">
                              ${customer.totalSpent || '0.00'}
                            </td>
                            <td className="py-3 px-4">
                              <Badge variant={customer.isActive ? 'success' : 'warning'}>
                                {customer.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <Button variant="ghost" size="sm" onClick={() => handleView(customer)}>
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleEdit(customer, 'customer')}>
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteCustomer(customer)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="py-8 px-4 text-center text-gray-500">
                            {loading ? 'Loading customers...' : 'No customers found'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Revenue Growth</p>
                      <p className="text-3xl font-bold text-gray-900">+12.5%</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                  <p className="text-sm text-green-600 mt-2">vs last month</p>
                </Card>
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
                      <p className="text-3xl font-bold text-gray-900">3.2%</p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-sm text-blue-600 mt-2">+0.3% improvement</p>
                </Card>
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
                      <p className="text-3xl font-bold text-gray-900">$72.50</p>
                    </div>
                    <DollarSign className="w-8 h-8 text-purple-600" />
                  </div>
                  <p className="text-sm text-purple-600 mt-2">+$5.20 increase</p>
                </Card>
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Customer Retention</p>
                      <p className="text-3xl font-bold text-gray-900">84%</p>
                    </div>
                    <Users className="w-8 h-8 text-orange-600" />
                  </div>
                  <p className="text-sm text-orange-600 mt-2">+2% improvement</p>
                </Card>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Trends</h3>
                  <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-600">
                      <BarChart3 className="w-16 h-16 mx-auto mb-4" />
                      <p className="text-lg font-medium">Sales Chart</p>
                      <p className="text-sm">Interactive chart would be here</p>
                    </div>
                  </div>
                </Card>
                
                <Card className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Categories</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Phone Cases</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{width: '75%'}}></div>
                        </div>
                        <span className="text-sm font-medium text-gray-900">75%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Figurines</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{width: '60%'}}></div>
                        </div>
                        <span className="text-sm font-medium text-gray-900">60%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Models</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div className="bg-purple-600 h-2 rounded-full" style={{width: '45%'}}></div>
                        </div>
                        <span className="text-sm font-medium text-gray-900">45%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Prototypes</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div className="bg-orange-600 h-2 rounded-full" style={{width: '30%'}}></div>
                        </div>
                        <span className="text-sm font-medium text-gray-900">30%</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">General Settings</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Store Name</label>
                      <Input type="text" defaultValue="3D Print Pro" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Store Email</label>
                      <Input type="email" defaultValue="admin@3dprintpro.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Store Phone</label>
                      <Input type="tel" defaultValue="+1 (555) 123-4567" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Store Address</label>
                      <Input type="text" defaultValue="123 Innovation Drive, Tech Valley, CA" />
                    </div>
                  </div>
                </Card>
                
                <Card className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Notification Settings</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Order Notifications</p>
                        <p className="text-sm text-gray-600">Get notified when new orders are placed</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded" />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Low Stock Alerts</p>
                        <p className="text-sm text-gray-600">Alert when products are running low</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded" />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Customer Messages</p>
                        <p className="text-sm text-gray-600">Notifications for customer inquiries</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded" />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Weekly Reports</p>
                        <p className="text-sm text-gray-600">Receive weekly analytics reports</p>
                      </div>
                      <input type="checkbox" className="rounded" />
                    </div>
                  </div>
                </Card>
              </div>
              
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
                      <option>USD - US Dollar</option>
                      <option>EUR - Euro</option>
                      <option>GBP - British Pound</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tax Rate (%)</label>
                    <Input type="number" defaultValue="8.5" step="0.1" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Shipping Rate</label>
                    <Input type="number" defaultValue="15.00" step="0.01" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Free Shipping Threshold</label>
                    <Input type="number" defaultValue="100.00" step="0.01" />
                  </div>
                </div>
              </Card>
              
              <div className="flex justify-end space-x-4">
                <Button variant="outline">Cancel</Button>
                <Button onClick={handleSaveSettings}>Save Changes</Button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add/Edit Product Modal */}
      {showAddProductModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">
                {selectedItem?.type === 'product' ? 'Edit Product' : 'Add New Product'}
              </h2>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  clearProductForm();
                  setShowAddProductModal(false);
                  setSelectedItem(null);
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Name <span className="text-red-500">*</span>
                  </label>
                  <Input 
                    type="text" 
                    placeholder="Enter product name"
                    value={productForm.name}
                    onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select 
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm({...productForm, categoryId: e.target.value})}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Material <span className="text-red-500">*</span>
                  </label>
                  <Input 
                    type="text" 
                    placeholder="e.g., PLA, ABS, PETG"
                    value={productForm.material}
                    onChange={(e) => setProductForm({...productForm, material: e.target.value})}
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea 
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Enter product description"
                  value={productForm.description}
                  onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price ($)
                  </label>
                  <Input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={productForm.price}
                    onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stock Quantity <span className="text-red-500">*</span>
                  </label>
                  <Input 
                    type="number" 
                    placeholder="0"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({...productForm, stock: e.target.value})}
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Print Time <span className="text-red-500">*</span>
                  </label>
                  <Input 
                    type="text" 
                    placeholder="e.g., 2 hours, 30 minutes"
                    value={productForm.printTime}
                    onChange={(e) => setProductForm({...productForm, printTime: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Difficulty Level <span className="text-red-500">*</span>
                  </label>
                  <select 
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={productForm.difficulty}
                    onChange={(e) => setProductForm({...productForm, difficulty: e.target.value})}
                    required
                  >
                    <option value="">Select difficulty</option>
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="ADVANCED">Advanced</option>
                    <option value="EXPERT">Expert</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Images
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input 
                    type="file" 
                    multiple 
                    accept="image/*" 
                    className="hidden" 
                    id="product-images"
                    onChange={handleImageUpload}
                    disabled={uploadingImages}
                  />
                  <label htmlFor="product-images" className="cursor-pointer">
                    <div className="text-gray-500">
                      <Plus className="w-8 h-8 mx-auto mb-2" />
                      <p>{uploadingImages ? 'Uploading...' : 'Click to upload images'}</p>
                      <p className="text-sm">PNG, JPG up to 10MB each</p>
                    </div>
                  </label>
                </div>
                
                {/* Display uploaded images */}
                {uploadedImages.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Uploaded Images ({uploadedImages.length})
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {uploadedImages.map((imageUrl, index) => (
                        <div key={index} className="relative group">
                          <img 
                            src={imageUrl} 
                            alt={`Product image ${index + 1}`}
                            className="w-full h-20 object-cover rounded border"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  3D Model File
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input type="file" accept=".stl,.obj,.3mf" className="hidden" id="model-file" />
                  <label htmlFor="model-file" className="cursor-pointer">
                    <div className="text-gray-500">
                      <Package className="w-8 h-8 mx-auto mb-2" />
                      <p>Upload 3D model</p>
                      <p className="text-sm">STL, OBJ, 3MF files</p>
                    </div>
                  </label>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="featured" className="rounded" />
                <label htmlFor="featured" className="text-sm font-medium text-gray-700">
                  Featured Product
                </label>
              </div>
              
              <div className="flex justify-end space-x-4 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    clearProductForm();
                    setShowAddProductModal(false);
                    setSelectedItem(null);
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Saving...' : (selectedItem?.type === 'product' ? 'Update Product' : 'Add Product')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Order Modal */}
      {showAddOrderModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">
                {selectedItem?.type === 'order' ? 'Edit Order' : 'Create New Order'}
              </h2>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setShowAddOrderModal(false);
                  setSelectedItem(null);
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Select customer</option>
                    <option value="john-smith">John Smith</option>
                    <option value="sarah-johnson">Sarah Johnson</option>
                    <option value="mike-wilson">Mike Wilson</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Order Status
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Products
                </label>
                <div className="border border-gray-300 rounded-md p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Selected Products</span>
                    <Button size="sm" variant="outline">
                      <Plus className="w-4 h-4 mr-1" />
                      Add Product
                    </Button>
                  </div>
                  <div className="text-sm text-gray-500">
                    No products selected
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Shipping Address
                  </label>
                  <textarea 
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Enter shipping address"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Order Notes
                  </label>
                  <textarea 
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Special instructions or notes"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-4 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowAddOrderModal(false);
                    setSelectedItem(null);
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={(e) => {
                    e.preventDefault();
                    const action = selectedItem?.type === 'order' ? 'updated' : 'created';
                    alert(`Order ${action} successfully!`);
                    setShowAddOrderModal(false);
                    setSelectedItem(null);
                  }}
                >
                  {selectedItem?.type === 'order' ? 'Update Order' : 'Create Order'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Customer Modal */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">
                {selectedItem?.type === 'customer' ? 'Edit Customer' : 'Add New Customer'}
              </h2>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setShowAddCustomerModal(false);
                  setSelectedItem(null);
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <Input 
                    type="text" 
                    placeholder="Enter first name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <Input 
                    type="text" 
                    placeholder="Enter last name"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <Input 
                    type="email" 
                    placeholder="customer@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <Input 
                    type="tel" 
                    placeholder="(555) 123-4567"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <textarea 
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Enter customer address"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <Input 
                    type="text" 
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State
                  </label>
                  <Input 
                    type="text" 
                    placeholder="State"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ZIP Code
                  </label>
                  <Input 
                    type="text" 
                    placeholder="12345"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Notes
                </label>
                <textarea 
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Internal notes about customer"
                />
              </div>
              
              <div className="flex justify-end space-x-4 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowAddCustomerModal(false);
                    setSelectedItem(null);
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={(e) => {
                    e.preventDefault();
                    const action = selectedItem?.type === 'customer' ? 'updated' : 'added';
                    alert(`Customer ${action} successfully!`);
                    setShowAddCustomerModal(false);
                    setSelectedItem(null);
                  }}
                >
                  {selectedItem?.type === 'customer' ? 'Update Customer' : 'Add Customer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-red-600">Confirm Delete</h2>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedItem(null);
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{selectedItem?.name || selectedItem?.customer || selectedItem?.id}"? 
              This action cannot be undone.
            </p>
            
            <div className="flex justify-end space-x-4">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedItem(null);
                }}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={confirmDelete}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;