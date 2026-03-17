import React, { useState } from 'react';
import { Camera, Upload, Scan, Loader2, CheckCircle, Info, X } from 'lucide-react';
import { API } from '../api';
import CameraModal from '../components/CameraModal';

export default function Scanner() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [images, setImages] = useState({ front: null, back: null });
  const [files, setFiles] = useState({ front: null, back: null });
  const [cameraOpen, setCameraOpen] = useState({ isOpen: false, side: null });
  const [method, setMethod] = useState('camera'); // 'camera' or 'upload'

  const handleFileChange = (side, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFiles(prev => ({ ...prev, [side]: file }));
    setImages(prev => ({ ...prev, [side]: URL.createObjectURL(file) }));
  };

  const handleCameraCapture = (file, dataUrl) => {
    const side = cameraOpen.side;
    setFiles(prev => ({ ...prev, [side]: file }));
    setImages(prev => ({ ...prev, [side]: dataUrl }));
  };

  const handleScan = async () => {
    if (!files.front) {
      alert("Please upload or capture the front side of the business card.");
      return;
    }

    const formData = new FormData();
    formData.append('front', files.front);
    if (files.back) {
      formData.append('back', files.back);
    }

    setLoading(true);
    try {
      await API.post('/cards/upload', formData);
      setSuccess(true);
      setImages({ front: null, back: null });
      setFiles({ front: null, back: null });
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      const msg = err.response?.data?.error || "Error processing card. Please try again.";
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-500 px-4 sm:px-0">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Scan Business Card</h1>
        <p className="text-sm sm:text-base text-slate-500">Capture both sides of the business card for maximum accuracy</p>
      </div>

      <div className="bg-white border border-slate-100 rounded-[20px] sm:rounded-[24px] shadow-sm p-6 sm:p-8 md:p-12 flex flex-col items-center">
        {!loading && !success && (
          <div className="w-full flex flex-col items-center">
            {/* Center Icon */}
            <div className="bg-indigo-50 p-3 sm:p-4 rounded-xl mb-4 sm:mb-6">
              <Scan className="text-indigo-600" size={28} />
            </div>

            <h3 className="text-base sm:text-lg font-semibold text-slate-800 text-center">Capture or Upload Business Card</h3>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 mb-6 sm:mb-8 text-center">Choose your preferred method to scan</p>

            {/* Method Toggle */}
            <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-6 sm:mb-10 w-full max-w-sm mx-auto shadow-inner">
              <button
                onClick={() => setMethod('camera')}
                className={`flex-1 py-2.5 sm:py-3 px-4 sm:px-6 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${method === 'camera' ? 'bg-white text-indigo-600 shadow-md transform scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Camera size={16} className="sm:w-[18px] sm:h-[18px]" /> Take Photo
              </button>
              <button
                onClick={() => setMethod('upload')}
                className={`flex-1 py-2.5 sm:py-3 px-4 sm:px-6 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${method === 'upload' ? 'bg-white text-blue-600 shadow-md transform scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Upload size={16} className="sm:w-[18px] sm:h-[18px]" /> Upload File
              </button>
            </div>

            {/* Selection Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 w-full max-w-4xl mb-8 sm:mb-12">
              {/* Front Side */}
              <div className="space-y-3 sm:space-y-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Front Side (Compulsory)</p>
                <div className="group relative">
                  {images.front ? (
                    <div className="relative h-48 sm:h-56 rounded-2xl sm:rounded-3xl border-2 border-indigo-500 bg-indigo-50/10 p-2 overflow-hidden shadow-lg shadow-indigo-100">
                      <img src={images.front} alt="Front" className="h-full w-full object-contain rounded-2xl" />
                      <button
                        onClick={() => { setFiles(p => ({ ...p, front: null })); setImages(p => ({ ...p, front: null })); }}
                        className="absolute top-3 right-3 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition-all hover:scale-110 active:scale-95 z-10"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : method === 'camera' ? (
                    <button
                      onClick={() => setCameraOpen({ isOpen: true, side: 'front' })}
                      className="w-full h-48 sm:h-56 flex flex-col items-center justify-center rounded-2xl sm:rounded-3xl border-2 border-dashed border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/30 transition-all shadow-sm group-hover:shadow-md animate-in zoom-in duration-300"
                    >
                      <div className="bg-indigo-100 p-3 sm:p-4 rounded-full mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                        <Camera className="text-indigo-600" size={24} />
                      </div>
                      <span className="text-sm sm:text-base font-bold text-slate-800">Capture Front</span>
                      <span className="text-slate-400 text-xs mt-1">Take a live photo</span>
                    </button>
                  ) : (
                    <label className="w-full h-48 sm:h-56 flex flex-col items-center justify-center rounded-2xl sm:rounded-3xl border-2 border-dashed border-slate-200 bg-white cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all shadow-sm group-hover:shadow-md animate-in zoom-in duration-300">
                      <div className="bg-blue-100 p-3 sm:p-4 rounded-full mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                        <Upload className="text-blue-600" size={24} />
                      </div>
                      <span className="text-sm sm:text-base font-bold text-slate-800">Upload Front</span>
                      <span className="text-slate-400 text-xs mt-1">Select from files</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange('front', e)} />
                    </label>
                  )}
                </div>
              </div>

              {/* Back Side */}
              <div className="space-y-3 sm:space-y-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Back Side (Optional)</p>
                <div className="group relative">
                  {images.back ? (
                    <div className="relative h-48 sm:h-56 rounded-2xl sm:rounded-3xl border-2 border-emerald-500 bg-emerald-50/10 p-2 overflow-hidden shadow-lg shadow-emerald-100">
                      <img src={images.back} alt="Back" className="h-full w-full object-contain rounded-2xl" />
                      <button
                        onClick={() => { setFiles(p => ({ ...p, back: null })); setImages(p => ({ ...p, back: null })); }}
                        className="absolute top-3 right-3 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition-all hover:scale-110 active:scale-95 z-10"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : method === 'camera' ? (
                    <button
                      onClick={() => setCameraOpen({ isOpen: true, side: 'back' })}
                      className="w-full h-48 sm:h-56 flex flex-col items-center justify-center rounded-2xl sm:rounded-3xl border-2 border-dashed border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/30 transition-all shadow-sm group-hover:shadow-md animate-in zoom-in duration-300"
                    >
                      <div className="bg-emerald-100 p-3 sm:p-4 rounded-full mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                        <Camera className="text-emerald-600" size={24} />
                      </div>
                      <span className="text-sm sm:text-base font-bold text-slate-800">Capture Back</span>
                      <span className="text-slate-400 text-xs mt-1">Take a live photo</span>
                    </button>
                  ) : (
                    <label className="w-full h-48 sm:h-56 flex flex-col items-center justify-center rounded-2xl sm:rounded-3xl border-2 border-dashed border-slate-200 bg-white cursor-pointer hover:border-teal-400 hover:bg-teal-50/30 transition-all shadow-sm group-hover:shadow-md animate-in zoom-in duration-300">
                      <div className="bg-teal-100 p-3 sm:p-4 rounded-full mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                        <Upload className="text-teal-600" size={24} />
                      </div>
                      <span className="text-sm sm:text-base font-bold text-slate-800">Upload Back</span>
                      <span className="text-slate-400 text-xs mt-1">Select from files</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange('back', e)} />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Scan Button */}
            <button
              onClick={handleScan}
              disabled={!files.front || loading}
              className={`w-full max-w-md py-4 rounded-2xl font-bold shadow-xl flex items-center justify-center gap-3 transition-all ${!files.front
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100 hover:translate-y-[-4px] active:translate-y-[-2px]'
                }`}
            >
              <Scan size={22} className="stroke-[2.5]" />
              {loading ? 'AI is Processing...' : 'Start Scanning Now'}
            </button>

            {/* Tips Section */}
            <div className="mt-12 w-full max-w-3xl bg-slate-50/50 p-6 rounded-2xl border border-slate-100/50 flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <Info size={16} className="text-indigo-500" /> Tips for Best Results
                </h4>
                <ul className="text-xs text-slate-500 space-y-2">
                  <li className="flex items-start gap-2"><span className="text-indigo-500">•</span> Ensure good lighting and avoid shadows</li>
                  <li className="flex items-start gap-2"><span className="text-indigo-500">•</span> Place card on a flat, contrasting surface</li>
                  <li className="flex items-start gap-2"><span className="text-indigo-500">•</span> Make sure all text is clearly visible</li>
                </ul>
              </div>
              <div className="hidden md:block w-px bg-slate-200 my-2"></div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <CheckCircle size={16} className="text-emerald-500" /> Why two sides?
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Scanning both sides helps our AI capture additional details like company addresses, social media links, and additional phone numbers often found on the back.
                </p>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="text-center py-20">
            <Loader2 className="animate-spin text-[#6366F1] mx-auto mb-6" size={64} />
            <h3 className="text-2xl font-bold text-slate-800">AI is reading the card...</h3>
            <p className="text-slate-400 mt-2">Extracting name, email, and company details</p>
          </div>
        )}

        {success && (
          <div className="text-center py-20 animate-in zoom-in">
            <div className="bg-emerald-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-emerald-500" size={48} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800">Scanning Complete!</h3>
            <p className="text-slate-500 mt-2">The contact has been successfully added to your CRM.</p>
          </div>
        )}
      </div>

      {/* Camera Modal */}
      <CameraModal
        isOpen={cameraOpen.isOpen}
        side={cameraOpen.side}
        onClose={() => setCameraOpen({ isOpen: false, side: null })}
        onCapture={handleCameraCapture}
      />
    </div>
  );
}
