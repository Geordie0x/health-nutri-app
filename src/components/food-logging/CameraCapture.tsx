'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Image, Zap, ZapOff, RotateCcw, Check } from 'lucide-react';

export interface CameraCaptureProps {
  onPhotoCapture: (imageDataUrl: string) => void;
  isAnalyzing: boolean;
  capturedImage: string | null;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({
  onPhotoCapture,
  isAnalyzing,
  capturedImage
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [analysisProgress, setAnalysisProgress] = useState(0);

  // Initialize camera
  const initializeCamera = useCallback(async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setHasPermission(true);
        setIsCameraReady(true);
      }
    } catch (error) {
      console.error('Camera access denied:', error);
      setHasPermission(false);
    }
  }, [facingMode]);

  // Request camera permission and start camera
  useEffect(() => {
    initializeCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [initializeCamera]);

  // Animate analysis progress
  useEffect(() => {
    if (isAnalyzing) {
      setAnalysisProgress(0);
      const interval = setInterval(() => {
        setAnalysisProgress(prev => {
          const newProgress = prev + Math.random() * 15 + 5;
          return newProgress >= 100 ? 100 : newProgress;
        });
      }, 200);

      return () => clearInterval(interval);
    } else {
      setAnalysisProgress(0);
    }
  }, [isAnalyzing]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    // Set canvas size to video size
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to data URL
    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
    onPhotoCapture(imageDataUrl);
  }, [onPhotoCapture]);

  const toggleFlash = () => {
    setIsFlashOn(!isFlashOn);
    // In a real app, you would control the camera flash here
  };

  const switchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const openGallery = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          onPhotoCapture(result);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const retakePhoto = () => {
    setAnalysisProgress(0);
    // Reset to camera view - parent component should handle this
    onPhotoCapture('');
  };

  // Permission denied screen
  if (hasPermission === false) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-900 px-8">
        <div className="w-32 h-32 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
          <Camera className="w-16 h-16 text-red-400" />
        </div>

        <h2 className="text-2xl font-bold text-white mb-4 text-center">
          Camera Access Required
        </h2>

        <p className="text-white/60 text-center mb-8 leading-relaxed">
          To log your meals with AI-powered food recognition, we need access to your camera.
          This helps us identify food items and calculate nutritional information automatically.
        </p>

        <button
          onClick={() => window.location.reload()}
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium transition-colors"
        >
          Grant Camera Access
        </button>

        <button
          onClick={openGallery}
          className="mt-4 text-white/60 hover:text-white underline"
        >
          Choose from Gallery Instead
        </button>
      </div>
    );
  }

  // Analysis screen
  if (isAnalyzing && capturedImage) {
    return (
      <div className="relative h-full bg-black">
        <img
          src={capturedImage}
          alt="Captured food"
          className="w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 mx-4 text-center">
            <div className="w-16 h-16 mx-auto mb-4 relative">
              <div className="w-16 h-16 border-4 border-blue-500/30 rounded-full animate-spin border-t-blue-500"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Camera className="w-6 h-6 text-blue-400" />
              </div>
            </div>

            <h3 className="text-xl font-semibold text-white mb-2">
              Analyzing Your Food...
            </h3>

            <p className="text-white/60 mb-4">
              Our AI is identifying ingredients and calculating nutrition
            </p>

            <div className="w-full bg-white/20 rounded-full h-2 mb-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${analysisProgress}%` }}
              />
            </div>

            <p className="text-sm text-white/50">
              This usually takes 5 seconds...
            </p>
          </div>

          <button
            onClick={retakePhoto}
            className="mt-6 bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Camera view
  return (
    <div className="relative h-full bg-black">
      {/* Video stream */}
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        playsInline
        muted
      />

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Camera overlay */}
      <div className="absolute inset-0">
        {/* Positioning guide */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            {/* Outer circle guide */}
            <div className="w-80 h-80 border-2 border-white/30 rounded-full"></div>

            {/* Inner circle guide */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-white/50 rounded-full">
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white/70 rounded-full animate-pulse"></div>
            </div>

            {/* Instruction text */}
            <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-lg">
              <p className="text-white text-sm font-medium whitespace-nowrap">
                Position your food in the circle
              </p>
            </div>
          </div>
        </div>

        {/* Top controls */}
        <div className="absolute top-16 right-4 flex flex-col space-y-2">
          <button
            onClick={toggleFlash}
            className={`w-12 h-12 rounded-full backdrop-blur-sm flex items-center justify-center transition-colors ${
              isFlashOn ? 'bg-yellow-500/20 text-yellow-400' : 'bg-black/20 text-white'
            }`}
          >
            {isFlashOn ? <Zap className="w-6 h-6" /> : <ZapOff className="w-6 h-6" />}
          </button>

          <button
            onClick={switchCamera}
            className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/30 transition-colors"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
        </div>

        {/* Bottom controls */}
        <div className="absolute bottom-32 left-0 right-0 flex justify-center items-center space-x-8">
          {/* Gallery button */}
          <button
            onClick={openGallery}
            className="w-16 h-16 rounded-2xl bg-black/20 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/30 transition-colors"
          >
            <Image className="w-8 h-8" />
          </button>

          {/* Capture button */}
          <button
            onClick={capturePhoto}
            disabled={!isCameraReady}
            className="relative w-20 h-20 rounded-full bg-white border-4 border-white/30 hover:scale-105 active:scale-95 transition-all duration-150 disabled:opacity-50 disabled:hover:scale-100"
          >
            <div className="absolute inset-2 rounded-full bg-white animate-pulse"></div>
            <Camera className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-black" />
          </button>

          {/* Switch mode hint */}
          <div className="w-16 h-16 flex items-center justify-center">
            <p className="text-white/60 text-xs text-center">
              Swipe up for more options
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CameraCapture;