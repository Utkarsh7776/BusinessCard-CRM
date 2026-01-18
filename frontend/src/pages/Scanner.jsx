import React, { useState } from 'react';
import { Camera, Upload, Scan, Loader2, CheckCircle, Info } from 'lucide-react';
import { API } from '../api';

export default function Scanner() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('front', file);

    setLoading(true);
    try {
      await API.post('/cards/upload', formData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch  {
      alert("Error processing card. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Scan Business Card</h1>
        <p className="text-slate-500">Capture business card data instantly with AI-powered OCR</p>
      </div>

      <div className="bg-white border border-slate-100 rounded-[24px] shadow-sm p-12 flex flex-col items-center">
        {!loading && !success && (
          <div className="w-full flex flex-col items-center">
            {/* Center Icon */}
            <div className="bg-indigo-50 p-4 rounded-xl mb-6">
              <Scan className="text-indigo-600" size={32} />
            </div>
            
            <h3 className="text-lg font-semibold text-slate-800">Upload or Capture Business Card</h3>
            <p className="text-slate-400 text-sm mt-1 mb-10">Supported formats: JPG, PNG, PDF</p>

            {/* Selection Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
              <label className="flex flex-col items-center justify-center p-10 bg-blue-50/30 border-2 border-dashed border-blue-200 rounded-2xl cursor-pointer hover:bg-blue-50 transition-all group">
                <Camera className="text-blue-600 mb-3" size={36} />
                <span className="font-bold text-slate-700">Use Camera</span>
                <span className="text-slate-400 text-xs mt-1">Take a photo now</span>
                <input type="file" capture="environment" accept="image/*" className="hidden" onChange={handleUpload}/>
              </label>

              <label className="flex flex-col items-center justify-center p-10 bg-emerald-50/30 border-2 border-dashed border-emerald-200 rounded-2xl cursor-pointer hover:bg-emerald-50 transition-all group">
                <Upload className="text-emerald-600 mb-3" size={36} />
                <span className="font-bold text-slate-700">Upload Image</span>
                <span className="text-slate-400 text-xs mt-1">Select from device</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload}/>
              </label>
            </div>

            {/* OR Separator */}
            <div className="flex items-center gap-4 w-full max-w-2xl my-8 text-slate-400">
              <div className="h-px bg-slate-100 flex-1"></div>
              <span className="text-xs font-bold tracking-widest uppercase">OR</span>
              <div className="h-px bg-slate-100 flex-1"></div>
            </div>

            {/* Demo Button */}
            <button className="w-full max-w-2xl bg-[#6366F1] hover:bg-[#4F46E5] text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 transition-all">
              <Scan size={20} className="stroke-[2.5]" /> Try Demo Scan (No Upload Required)
            </button>

            {/* Tips Section */}
            <div className="mt-10 w-full max-w-2xl bg-slate-50/50 p-6 rounded-2xl border border-slate-100/50">
               <h4 className="text-sm font-bold text-slate-700 mb-3">Tips for Best Results</h4>
               <ul className="text-sm text-slate-500 space-y-2">
                 <li className="flex items-start gap-2">
                    <span className="text-indigo-500 mt-1">•</span> 
                    Ensure good lighting and avoid shadows
                 </li>
                 <li className="flex items-start gap-2">
                    <span className="text-indigo-500 mt-1">•</span> 
                    Place card on a flat, contrasting surface
                 </li>
                 <li className="flex items-start gap-2">
                    <span className="text-indigo-500 mt-1">•</span> 
                    Make sure all text is clearly visible
                 </li>
                 <li className="flex items-start gap-2">
                    <span className="text-indigo-500 mt-1">•</span> 
                    Avoid blurry or tilted images
                 </li>
               </ul>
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
    </div>
  );
}