import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiClientError } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import type { FoodScanResult } from "../../types";
import { ScanResults } from "./ScanResults";

type ScannerStep = "idle" | "camera" | "preview" | "scanning" | "results";

interface FoodScannerProps {
  onScanSuccess?: (result: FoodScanResult) => void;
}

export function FoodScanner({ onScanSuccess }: FoodScannerProps = {}) {
  const { token } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<ScannerStep>("idle");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<FoodScanResult | null>(null);
  const [scanMessage, setScanMessage] = useState("");

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [stopCamera, previewUrl]);

  const startCamera = async () => {
    setError(null);
    setScanResult(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        "Camera not supported in this browser. Use Upload photo instead."
      );
      return;
    }

    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStep("camera");
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setError(
          "Camera permission denied. Allow camera access in browser settings, or upload a photo."
        );
      } else if (name === "NotFoundError") {
        setError("No camera found. Use Upload photo instead.");
      } else {
        setError("Could not open camera. Try upload or a different browser.");
      }
    }
  };

  const setPreviewFromBlob = (blob: Blob) => {
    stopCamera();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    setStep("preview");
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) setPreviewFromBlob(blob);
      },
      "image/jpeg",
      0.85
    );
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5MB.");
      return;
    }
    setError(null);
    setPreviewFromBlob(file);
    e.target.value = "";
  };

  const blobToDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  const analyzePreview = async () => {
    if (!previewUrl || !token) return;

    setError(null);
    setStep("scanning");

    try {
      const res = await fetch(previewUrl);
      const blob = await res.blob();
      const dataUrl = await blobToDataUrl(blob);
      const { scan, message } = await api.scanFood(token, dataUrl);
      setScanResult(scan);
      setScanMessage(message);
      if (onScanSuccess) {
        onScanSuccess(scan);
      }
      setStep("results");
    } catch (err) {
      setStep("preview");
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Scan failed. Please try again."
      );
    }
  };

  const resetScanner = () => {
    stopCamera();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setScanResult(null);
    setScanMessage("");
    setError(null);
    setStep("idle");
  };

  if (step === "results" && scanResult) {
    return (
      <ScanResults
        result={scanResult}
        message={scanMessage}
        onScanAgain={resetScanner}
      />
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" aria-hidden />

      {step === "idle" && (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-surface-border bg-surface-muted">
            <svg
              className="h-7 w-7 text-ink-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a41.763 41.763 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-3.704 0l-.822 1.316z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
              />
            </svg>
          </div>
          <p className="max-w-sm text-sm text-ink-muted">
            Take a photo of your meal or nutrition label for AI-powered analysis
            tailored to your goals.
          </p>
          <div className="mt-6 flex w-full max-w-xs flex-col gap-3 sm:flex-row sm:max-w-none sm:justify-center">
            <button type="button" onClick={startCamera} className="btn-primary">
              Open camera
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary"
            >
              Upload photo
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>
      )}

      {step === "camera" && (
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-lg bg-black aspect-[4/3]">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={resetScanner} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="button" onClick={capturePhoto} className="btn-primary flex-1">
              Capture photo
            </button>
          </div>
        </div>
      )}

      {(step === "preview" || step === "scanning") && previewUrl && (
        <div className="space-y-4">
          <img
            src={previewUrl}
            alt="Captured meal"
            className="w-full rounded-lg border border-surface-border object-cover aspect-[4/3]"
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={resetScanner}
              disabled={step === "scanning"}
              className="btn-secondary flex-1"
            >
              Retake
            </button>
            <button
              type="button"
              onClick={analyzePreview}
              disabled={step === "scanning"}
              className="btn-primary flex-1"
            >
              {step === "scanning" ? "Analyzing..." : "Analyze food"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
