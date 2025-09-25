'use client';

import React, { useState, useCallback } from 'react';
import { Camera, Search, QrCode, X, Image, Zap, ZapOff } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import CameraCapture from '@/components/food-logging/CameraCapture';

export type FoodLoggingMode = 'camera' | 'search' | 'barcode';

export interface FoodLoggingScreenProps {
  onClose?: () => void;
  onFoodLogged?: (foodData: any) => void;
}

const FoodLoggingScreen: React.FC<FoodLoggingScreenProps> = ({
  onClose,
  onFoodLogged
}) => {
  const [mode, setMode] = useState<FoodLoggingMode>('camera');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const handlePhotoCapture = useCallback((imageDataUrl: string) => {
    setCapturedImage(imageDataUrl);
    setIsAnalyzing(true);

    // Simulate AI analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      // Mock food data - in real app this would come from AI service
      const mockFoodData = {
        foods: [
          { name: 'Grilled Chicken Breast', calories: 231, protein: 43.5, carbs: 0, fat: 5 },
          { name: 'Steamed Broccoli', calories: 25, protein: 3, carbs: 5, fat: 0.3 },
          { name: 'Brown Rice', calories: 112, protein: 2.3, carbs: 23, fat: 0.9 }
        ],
        totalCalories: 368,
        confidence: 0.87
      };
      onFoodLogged?.(mockFoodData);
    }, 3000);
  }, [onFoodLogged]);

  const handleModeSwitch = (newMode: FoodLoggingMode) => {
    setMode(newMode);
    setCapturedImage(null);
    setIsAnalyzing(false);
  };

  const renderModeContent = () => {
    switch (mode) {
      case 'camera':
        return (
          <CameraCapture
            onPhotoCapture={handlePhotoCapture}
            isAnalyzing={isAnalyzing}
            capturedImage={capturedImage}
          />
        );
      case 'search':
        return <SearchMode onFoodLogged={onFoodLogged} />;
      case 'barcode':
        return <BarcodeMode onFoodLogged={onFoodLogged} />;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 flex justify-between items-center p-4">
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/30 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-white font-semibold text-lg">
          {mode === 'camera' && 'Log Food with Camera'}
          {mode === 'search' && 'Search Food Database'}
          {mode === 'barcode' && 'Scan Barcode'}
        </div>

        <div className="w-10 h-10" /> {/* Spacer */}
      </div>

      {/* Mode Switcher */}
      <div className="absolute bottom-20 left-4 right-4 z-10">
        <GlassCard className="p-2">
          <div className="flex justify-center space-x-2">
            <button
              onClick={() => handleModeSwitch('camera')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                mode === 'camera'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Camera className="w-5 h-5" />
              <span>Camera</span>
            </button>

            <button
              onClick={() => handleModeSwitch('search')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                mode === 'search'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Search className="w-5 h-5" />
              <span>Search</span>
            </button>

            <button
              onClick={() => handleModeSwitch('barcode')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                mode === 'barcode'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <QrCode className="w-5 h-5" />
              <span>Barcode</span>
            </button>
          </div>
        </GlassCard>
      </div>

      {/* Main Content */}
      <div className="h-full">
        {renderModeContent()}
      </div>
    </div>
  );
};

// Search Mode Component
const SearchMode: React.FC<{ onFoodLogged?: (data: any) => void }> = ({ onFoodLogged }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    // Mock search results
    if (query.length > 2) {
      setSearchResults([
        { id: 1, name: 'Apple', calories: 52, brand: 'Generic' },
        { id: 2, name: 'Banana', calories: 89, brand: 'Generic' },
        { id: 3, name: 'Chicken Breast', calories: 165, brand: 'Generic' },
      ]);
    } else {
      setSearchResults([]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 pt-20 pb-32">
      <div className="flex-1 px-4">
        <div className="mb-6">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search for food items..."
            className="w-full p-4 bg-white/10 backdrop-blur-sm rounded-xl text-white placeholder-white/60 border border-white/20"
          />
        </div>

        <div className="space-y-3">
          {searchResults.map((item) => (
            <GlassCard key={item.id} className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-white font-medium">{item.name}</h3>
                  <p className="text-white/60">{item.calories} calories per serving</p>
                </div>
                <GlassButton
                  size="sm"
                  onClick={() => onFoodLogged?.({ foods: [item] })}
                >
                  Add
                </GlassButton>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
};

// Barcode Mode Component
const BarcodeMode: React.FC<{ onFoodLogged?: (data: any) => void }> = ({ onFoodLogged }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gray-900 pt-20 pb-32 px-4">
      <div className="w-64 h-64 border-2 border-white/30 rounded-2xl flex items-center justify-center mb-6">
        <QrCode className="w-24 h-24 text-white/50" />
      </div>

      <div className="text-center">
        <h2 className="text-xl font-semibold text-white mb-2">
          Position barcode in the frame
        </h2>
        <p className="text-white/60 mb-6">
          We'll automatically detect and scan the barcode
        </p>
      </div>

      <GlassButton onClick={() => onFoodLogged?.({ foods: [] })}>
        Manual Entry Instead
      </GlassButton>
    </div>
  );
};

export default FoodLoggingScreen;