import React, { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from "html5-qrcode";

interface ProductData {
  product_name?: string;
  nutriments?: {
    "energy-kcal_100g"?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
    fiber_100g?: number;
  };
  image_url?: string;
}

interface BarcodeScannerProps {
  onScanSuccess: (data: {
    foodName: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    healthScore: number;
    imageUrl?: string;
  }) => void;
  onClose: () => void;
}

export function BarcodeScanner({ onScanSuccess, onClose }: BarcodeScannerProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    scannerRef.current = new Html5QrcodeScanner(
      "reader",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        supportedScanTypes: [0], // Camera scan only, or remove for file scan
      },
      false
    );

    scannerRef.current.render(handleScan, handleError);

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, []);

  const handleScan = async (decodedText: string) => {
    if (loading) return;
    setLoading(true);
    
    // Stop scanner
    if (scannerRef.current) {
      scannerRef.current.pause(true);
    }

    try {
      const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${decodedText}.json`);
      const data = await response.json();

      if (data.status === 1 && data.product) {
        const product: ProductData = data.product;
        const nutriments = product.nutriments || {};

        // Simple health score logic (1-10) based on macros and fiber
        const protein = nutriments.proteins_100g || 0;
        const fiber = nutriments.fiber_100g || 0;
        const fat = nutriments.fat_100g || 0;
        
        let score = 5; // Base score
        if (protein > 10) score += 2;
        if (fiber > 5) score += 2;
        if (fat > 20) score -= 2;
        score = Math.max(1, Math.min(10, score));

        onScanSuccess({
          foodName: product.product_name || "Unknown Product",
          calories: Math.round(nutriments["energy-kcal_100g"] || 0),
          protein: Math.round(protein),
          carbs: Math.round(nutriments.carbohydrates_100g || 0),
          fat: Math.round(fat),
          fiber: Math.round(fiber),
          healthScore: score,
          imageUrl: product.image_url,
        });
      } else {
        setError("Product not found in Open Food Facts database.");
      }
    } catch (err) {
      setError("Failed to fetch product data.");
    } finally {
      setLoading(false);
      // Resume scanner if failed
      if (scannerRef.current) {
         scannerRef.current.resume();
      }
    }
  };

  const handleError = (err: any) => {
    // Ignore frequent scan errors when no barcode is in sight
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden relative">
        <div className="p-4 border-b flex justify-between items-center">
          <h3 className="font-semibold text-lg">Scan Barcode</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-black font-bold">
            X
          </button>
        </div>
        
        <div className="p-4">
          <div id="reader" className="w-full"></div>
          
          {loading && (
            <div className="text-center mt-4 text-blue-600 font-medium">
              Looking up product...
            </div>
          )}
          
          {error && (
            <div className="text-center mt-4 text-red-500 text-sm">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
