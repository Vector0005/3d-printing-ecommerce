import React, { useState, useEffect } from 'react';
import { apiClient, productApi } from '../../services/api';

interface ApiTestProps {
  className?: string;
}

const ApiTest: React.FC<ApiTestProps> = ({ className = '' }) => {
  const [healthStatus, setHealthStatus] = useState<string>('Checking...');
  const [productsStatus, setProductsStatus] = useState<string>('Checking...');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    testApiConnection();
  }, []);

  const testApiConnection = async () => {
    setIsLoading(true);
    
    try {
      // Test health endpoint
      const healthResponse = await apiClient.healthCheck();
      if (healthResponse.success) {
        setHealthStatus(`✅ Backend Connected: ${healthResponse.data?.message}`);
      } else {
        setHealthStatus(`❌ Health Check Failed: ${healthResponse.error}`);
      }

      // Test products endpoint
      const productsResponse = await productApi.getProducts();
      if (productsResponse.success) {
        const productCount = Array.isArray(productsResponse.data) ? productsResponse.data.length : 0;
        setProductsStatus(`✅ Products API Working: ${productCount} products found`);
      } else {
        setProductsStatus(`⚠️ Products API Issue: ${productsResponse.error} (This is expected if database isn't seeded)`);
      }
    } catch (error) {
      setHealthStatus('❌ Connection Failed: Network error');
      setProductsStatus('❌ Products API Failed: Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const retryTest = () => {
    testApiConnection();
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">API Connection Test</h3>
        <button
          onClick={retryTest}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Testing...' : 'Retry Test'}
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-4 h-4 mt-1">
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            ) : null}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-700">Backend Health Check:</p>
            <p className="text-sm text-gray-600 mt-1">{healthStatus}</p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-4 h-4 mt-1">
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            ) : null}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-700">Products API Test:</p>
            <p className="text-sm text-gray-600 mt-1">{productsStatus}</p>
          </div>
        </div>

        <div className="mt-4 p-3 bg-gray-50 rounded-md">
          <p className="text-xs text-gray-500">
            <strong>API Base URL:</strong> {import.meta.env.VITE_API_URL || 'http://localhost:5000'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            <strong>Frontend URL:</strong> {window.location.origin}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ApiTest;