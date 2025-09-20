import React, { useState } from 'react';
import { Upload, FileText, Palette, Ruler, DollarSign, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { Button, Card, Badge } from '../components/ui';

interface UploadedFile {
  name: string;
  size: number;
  type: string;
  preview?: string;
}

const CustomDesign: React.FC = () => {
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState('PLA');
  const [selectedColor, setSelectedColor] = useState('White');
  const [scale, setScale] = useState(100);
  const [quantity, setQuantity] = useState(1);
  const [estimatedPrice, setEstimatedPrice] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    description: '',
    urgency: 'standard'
  });

  const materials = [
    { name: 'PLA', price: 0.05, description: 'Easy to print, biodegradable' },
    { name: 'ABS', price: 0.06, description: 'Strong and durable' },
    { name: 'PETG', price: 0.07, description: 'Chemical resistant' },
    { name: 'TPU', price: 0.12, description: 'Flexible material' },
    { name: 'Resin', price: 0.15, description: 'High detail prints' }
  ];

  const colors = ['White', 'Black', 'Red', 'Blue', 'Green', 'Yellow', 'Orange', 'Purple'];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const fileData: UploadedFile = {
        name: file.name,
        size: file.size,
        type: file.type
      };
      setUploadedFile(fileData);
      calculateEstimate(fileData, selectedMaterial, scale, quantity);
    }
  };

  const calculateEstimate = (file: UploadedFile | null, material: string, scale: number, quantity: number) => {
    if (!file) {
      setEstimatedPrice(0);
      return;
    }

    const materialData = materials.find(m => m.name === material);
    const basePrice = 25; // Base setup cost
    const materialCost = (file.size / 1000000) * (materialData?.price || 0.05) * (scale / 100) * quantity;
    const total = basePrice + materialCost;
    setEstimatedPrice(Math.round(total * 100) / 100);
  };

  const handleMaterialChange = (material: string) => {
    setSelectedMaterial(material);
    calculateEstimate(uploadedFile, material, scale, quantity);
  };

  const handleScaleChange = (newScale: number) => {
    setScale(newScale);
    calculateEstimate(uploadedFile, selectedMaterial, newScale, quantity);
  };

  const handleQuantityChange = (newQuantity: number) => {
    setQuantity(newQuantity);
    calculateEstimate(uploadedFile, selectedMaterial, scale, newQuantity);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    alert('Quote request submitted successfully! We\'ll contact you within 24 hours.');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Custom 3D Design Service
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Upload your 3D model or describe your idea, and we'll bring it to life with professional 3D printing.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Left Column - Upload and Configuration */}
            <div className="space-y-8">
              {/* File Upload */}
              <Card className="p-8">
                <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                  <Upload className="w-6 h-6" />
                  Upload Your Design
                </h2>
                
                {!uploadedFile ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-400 transition-colors">
                    <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Drop your 3D file here
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Supports STL, OBJ, 3MF, PLY files up to 50MB
                    </p>
                    <input
                      type="file"
                      accept=".stl,.obj,.3mf,.ply"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload">
                      <Button className="cursor-pointer">
                        Choose File
                      </Button>
                    </label>
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                      <div>
                        <h3 className="font-medium text-green-900">{uploadedFile.name}</h3>
                        <p className="text-sm text-green-700">
                          {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setUploadedFile(null)}
                      className="w-full"
                    >
                      Upload Different File
                    </Button>
                  </div>
                )}

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Supported Formats:</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm text-blue-700">
                    <div>• STL (Stereolithography)</div>
                    <div>• OBJ (Wavefront)</div>
                    <div>• 3MF (3D Manufacturing)</div>
                    <div>• PLY (Polygon File)</div>
                  </div>
                </div>
              </Card>

              {/* Material Selection */}
              <Card className="p-8">
                <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                  <Palette className="w-6 h-6" />
                  Material & Color
                </h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Material
                    </label>
                    <div className="grid grid-cols-1 gap-3">
                      {materials.map((material) => (
                        <div
                          key={material.name}
                          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedMaterial === material.name
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => handleMaterialChange(material.name)}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <h3 className="font-medium">{material.name}</h3>
                              <p className="text-sm text-gray-600">{material.description}</p>
                            </div>
                            <Badge variant="secondary">
                              ${material.price}/g
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Color
                    </label>
                    <div className="grid grid-cols-4 gap-3">
                      {colors.map((color) => (
                        <button
                          key={color}
                          className={`p-3 border rounded-lg text-sm font-medium transition-colors ${
                            selectedColor === color
                              ? 'border-blue-500 bg-blue-50 text-blue-700'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedColor(color)}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Scale and Quantity */}
              <Card className="p-8">
                <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                  <Ruler className="w-6 h-6" />
                  Scale & Quantity
                </h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Scale: {scale}%
                    </label>
                    <input
                      type="range"
                      min="25"
                      max="200"
                      value={scale}
                      onChange={(e) => handleScaleChange(Number(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>25%</span>
                      <span>100%</span>
                      <span>200%</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Quantity
                    </label>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(Math.max(1, quantity - 1))}
                      >
                        -
                      </Button>
                      <span className="text-lg font-medium w-12 text-center">{quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(quantity + 1)}
                      >
                        +
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Right Column - Quote Form and Estimate */}
            <div className="space-y-8">
              {/* Price Estimate */}
              <Card className="p-8">
                <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                  <DollarSign className="w-6 h-6" />
                  Price Estimate
                </h2>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-gray-600">Base Setup Cost</span>
                    <span className="font-medium">$25.00</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-gray-600">Material Cost</span>
                    <span className="font-medium">
                      ${uploadedFile ? (estimatedPrice - 25).toFixed(2) : '0.00'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-3 text-lg font-bold">
                    <span>Total Estimate</span>
                    <span className="text-blue-600">${estimatedPrice.toFixed(2)}</span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                      <p className="font-medium mb-1">This is an estimate</p>
                      <p>Final pricing may vary based on complexity, support material, and finishing requirements.</p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Quote Request Form */}
              <Card className="p-8">
                <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                  <Send className="w-6 h-6" />
                  Request Quote
                </h2>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Project Description
                      </label>
                      <textarea
                        rows={4}
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="Describe your project, intended use, any special requirements..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Timeline
                      </label>
                      <select
                        value={formData.urgency}
                        onChange={(e) => setFormData({...formData, urgency: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="standard">Standard (5-7 days)</option>
                        <option value="rush">Rush (2-3 days) +50%</option>
                        <option value="express">Express (24 hours) +100%</option>
                      </select>
                    </div>
                  </div>
                  
                  <Button type="submit" className="w-full" size="lg">
                    Request Quote
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomDesign;