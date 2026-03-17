import React, { useRef, useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Camera, X, RefreshCw, Check, AlertCircle } from 'lucide-react';

export default function CameraModal({ isOpen, onClose, onCapture, side }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [capturedImage, setCapturedImage] = useState(null);
    const [error, setError] = useState(null);
    const [isCameraReady, setIsCameraReady] = useState(false);

    useEffect(() => {
        if (isOpen) {
            startCamera();
            // Prevent body scroll on mobile when modal is open
            document.body.style.overflow = 'hidden';
        } else {
            stopCamera();
            // Re-enable body scroll
            document.body.style.overflow = 'unset';
        }
        return () => {
            stopCamera();
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const startCamera = async () => {
        setError(null);
        setIsCameraReady(false);
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error("SecureContextError");
            }

            const constraints = {
                video: {
                    facingMode: 'environment', // Always use back camera for card scanning
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                }
            };

            let newStream;
            try {
                newStream = await navigator.mediaDevices.getUserMedia(constraints);
            } catch (initialErr) {
                // Fallback for some desktop browsers if specific constraints fail
                console.warn("Initial camera constraints failed, trying fallback...", initialErr);
                newStream = await navigator.mediaDevices.getUserMedia({ video: true });
            }

            setStream(newStream);
            if (videoRef.current) {
                videoRef.current.srcObject = newStream;
                videoRef.current.onloadedmetadata = () => {
                    setIsCameraReady(true);
                };
            }
        } catch (err) {
            console.error("Camera access error:", err);
            let userMsg = "Could not access camera. Please ensure you have given permission.";

            if (err.message === "SecureContextError") {
                userMsg = "Browser blocked camera. Please use HTTPS or 'localhost'.";
            } else if (err.name === 'NotAllowedError') {
                userMsg = "Camera permission was denied. Please allow camera access in your browser settings.";
            } else if (err.name === 'NotFoundError') {
                userMsg = "No camera found on this device.";
            } else if (err.name === 'NotReadableError') {
                userMsg = "Camera is already in use by another application.";
            }

            setError(userMsg);
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setCapturedImage(null);
        setIsCameraReady(false);
    };

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');

            // Business card standard aspect ratio is approx 1.75:1
            const cardAspectRatio = 1.75 / 1;

            // Calculate dimensions based on the video's actual resolution
            // We want to capture the middle portion that matches our UI frame
            const videoWidth = video.videoWidth;
            const videoHeight = video.videoHeight;
            const videoAspectRatio = videoWidth / videoHeight;

            let sourceWidth, sourceHeight, sourceX, sourceY;

            if (videoAspectRatio > cardAspectRatio) {
                // Video is wider than card frame (e.g. 16:9 vs 1.75:1)
                sourceHeight = videoHeight * 0.8; // Use 80% of height
                sourceWidth = sourceHeight * cardAspectRatio;
            } else {
                // Video is taller than card frame (e.g. 4:3 vs 1.75:1)
                sourceWidth = videoWidth * 0.9; // Use 90% of width
                sourceHeight = sourceWidth / cardAspectRatio;
            }

            sourceX = (videoWidth - sourceWidth) / 2;
            sourceY = (videoHeight - sourceHeight) / 2;

            canvas.width = sourceWidth;
            canvas.height = sourceHeight;

            context.drawImage(
                video,
                sourceX, sourceY, sourceWidth, sourceHeight, // Source rect
                0, 0, sourceWidth, sourceHeight // Destination rect
            );

            const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
            setCapturedImage(dataUrl);
        }
    };

    const handleConfirm = () => {
        if (capturedImage) {
            // Convert dataUrl to File object
            fetch(capturedImage)
                .then(res => res.blob())
                .then(blob => {
                    const file = new File([blob], `camera_${side}_${Date.now()}.jpg`, { type: 'image/jpeg' });
                    onCapture(file, capturedImage);
                    onClose();
                });
        }
    };

    if (!isOpen) return null;

    const modalContent = (
        <div
            className="fixed bg-black animate-in fade-in duration-200"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 999999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}
        >
            {/* Desktop: Centered Modal, Mobile: Full Screen */}
            <div
                className="bg-white shadow-2xl sm:rounded-3xl overflow-hidden"
                style={{
                    width: '100%',
                    height: '100%',
                    maxWidth: window.innerWidth < 640 ? '100%' : '672px',
                    maxHeight: window.innerWidth < 640 ? '100%' : '90vh',
                    display: 'grid',
                    gridTemplateRows: 'auto 1fr auto'
                }}
            >
                {/* Header - Fixed Height */}
                <div className="p-3 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-white">
                    <div className="flex-1 min-w-0 pr-2">
                        <h3 className="text-base sm:text-xl font-bold text-slate-800 truncate">
                            Capture {side === 'front' ? 'Front' : 'Back'} Side
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500">Position the card inside the frame</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600 flex-shrink-0"
                    >
                        <X size={20} className="sm:w-6 sm:h-6" />
                    </button>
                </div>

                {/* Content - Camera Feed - Fills Available Space */}
                <div className="relative bg-slate-900 flex items-center justify-center overflow-hidden" style={{ minHeight: 0 }}>
                    {error ? (
                        <div className="text-center p-8">
                            <div className="bg-red-50 text-red-500 p-4 rounded-2xl flex flex-col items-center gap-3">
                                <AlertCircle size={40} />
                                <p className="font-semibold">{error}</p>
                                <button
                                    onClick={startCamera}
                                    className="mt-2 bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-600 transition-colors"
                                >
                                    Try Again
                                </button>
                            </div>
                        </div>
                    ) : capturedImage ? (
                        <div className="w-full h-full p-4 sm:p-8 flex items-center justify-center">
                            <img src={capturedImage} alt="Captured" className="max-w-full max-h-full object-contain rounded-xl shadow-2xl border-4 border-white" />
                        </div>
                    ) : (
                        <>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                className="w-full h-full object-cover"
                            />
                            {/* Overlay Frame */}
                            <div className="absolute inset-0 bg-black/40 pointer-events-none flex items-center justify-center">
                                {/* The Frame */}
                                <div className="w-[90%] aspect-[1.75/1] border-2 border-dashed border-white/80 rounded-2xl relative shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]">
                                    <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-indigo-500 rounded-tl-xl"></div>
                                    <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-indigo-500 rounded-tr-xl"></div>
                                    <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-indigo-500 rounded-bl-xl"></div>
                                    <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-indigo-500 rounded-br-xl"></div>

                                    {/* Helper Text */}
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Place card here</p>
                                    </div>
                                </div>
                            </div>
                            {!isCameraReady && (
                                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50">
                                    <RefreshCw className="animate-spin text-white" size={32} />
                                </div>
                            )}
                        </>
                    )}
                    <canvas ref={canvasRef} className="hidden" />
                </div>

                {/* Footer - Fixed Height - Always Visible */}
                <div className="p-4 sm:p-8 bg-white border-t border-slate-100 flex items-center justify-center gap-3 sm:gap-4">
                    {capturedImage ? (
                        <>
                            <button
                                onClick={() => setCapturedImage(null)}
                                className="flex-1 py-3 sm:py-4 border-2 border-slate-200 text-slate-600 rounded-xl sm:rounded-2xl text-sm sm:text-base font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-all"
                            >
                                <RefreshCw size={18} className="sm:w-5 sm:h-5" /> Retake
                            </button>
                            <button
                                onClick={handleConfirm}
                                className="flex-1 py-3 sm:py-4 bg-emerald-600 text-white rounded-xl sm:rounded-2xl text-sm sm:text-base font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all"
                            >
                                <Check size={18} className="sm:w-5 sm:h-5" /> Use Photo
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={handleCapture}
                            disabled={!isCameraReady}
                            className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all ${isCameraReady
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-600 hover:scale-110 active:scale-95'
                                : 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed'
                                }`}
                        >
                            <Camera size={32} className="stroke-[2.5]" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );

    // Render modal using portal to bypass navbar and other containers
    return ReactDOM.createPortal(modalContent, document.body);
}
