import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Camera, CameraOff, AlertCircle } from 'lucide-react';

// We'll use a simple video-based scanner
import QrReader from 'react-qr-reader';

export default function QRScanner({ onScan }) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const [scanResult, setScanResult] = useState('');

  function handleScan(data) {
    if (data) {
      setScanResult(data);
      onScan(data);
      setIsScanning(false);
    }
  }

  function handleError(err) {
    console.error('QR Scanner Error:', err);
    setError('Camera error. Please check permissions and try again.');
    setIsScanning(false);
  }

  function startScanning() {
    setError('');
    setScanResult('');
    setIsScanning(true);
  }

  function stopScanning() {
    setIsScanning(false);
    setScanResult('');
  }

  return (
    <div className="glass rounded-2xl p-6 border border-charcoal/10 dark:border-white/10">
      <div className="w-full rounded-xl overflow-hidden bg-black/20 min-h-[300px] flex items-center justify-center relative">
        {isScanning ? (
          <div className="w-full">
            <QrReader
              delay={300}
              onError={handleError}
              onScan={handleScan}
              style={{ width: '100%' }}
              constraints={{
                video: { facingMode: 'environment' }
              }}
            />
            <div className="absolute inset-0 pointer-events-none border-2 border-violet/50 rounded-xl">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-violet rounded-lg animate-pulse" />
            </div>
          </div>
        ) : (
          <div className="text-center p-8">
            <Camera className="mx-auto mb-3 text-charcoal/30 dark:text-cream/30" size={48} />
            <p className="text-charcoal/60 dark:text-cream/60 text-sm">Camera inactive</p>
            <p className="text-charcoal/40 dark:text-cream/40 text-xs mt-1">Click "Start Camera" to begin scanning</p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2">
          <AlertCircle size={16} className="text-red-500" />
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}

      {scanResult && (
        <div className="mt-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
          <p className="text-sm text-green-500 text-center">Last scan: {scanResult}</p>
        </div>
      )}

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={isScanning ? stopScanning : startScanning}
        className={`w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${
          isScanning
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : 'bg-violet hover:bg-violet-glow text-white shadow-glow-violet'
        }`}
      >
        {isScanning ? (
          <>
            <CameraOff size={18} /> Stop Scanner
          </>
        ) : (
          <>
            <Camera size={18} /> Start Camera
          </>
        )}
      </motion.button>

      <div className="mt-4 text-xs text-charcoal/60 dark:text-cream/60 text-center">
        <p>Allow camera access when prompted</p>
        <p className="mt-1">Hold QR code steady in front of camera</p>
      </div>
    </div>
  );
}