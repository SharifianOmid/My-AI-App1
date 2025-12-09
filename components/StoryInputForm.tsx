import React, { useState } from 'react';
import type { StoryInput } from '../types';
import { BookIcon, BrainIcon, CameraIcon, ChevronLeftIcon, ChevronRightIcon, SparklesIcon, UserGroupIcon } from './icons';

interface StoryInputFormProps {
  onGenerate: (inputs: StoryInput) => void;
}

const initialFormData: Omit<StoryInput, 'numScenes'> = {
    storyDuration: '3 دقیقه',
    sceneDuration: '10 ثانیه',
    imageStyle: 'انیمیشن سه بعدی',
    locations: ['مدرسه'],
    storyText: '',
    storyDetails: '',
    characters: '۲ کودک کنجکاو و ۱ معلم مهربان',
    characterDetails: '',
    educationalText: '',
};

const locationOptions = ['مدرسه', 'مسجد', 'خیابان', 'خانه', 'جنگل', 'طبیعت'];

export const StoryInputForm: React.FC<StoryInputFormProps> = ({ onGenerate }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Omit<StoryInput, 'numScenes'>>(initialFormData);
  const [numScenes, setNumScenes] = useState<number>(12);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    setFormData((prev) => {
      const currentLocations = prev.locations;
      if (checked) {
        return { ...prev, locations: [...currentLocations, value] };
      } else {
        return { ...prev, locations: currentLocations.filter((loc) => loc !== value) };
      }
    });
  };

  const handleNext = () => setStep((prev) => Math.min(prev + 1, 5));
  const handlePrev = () => setStep((prev) => Math.max(prev - 1, 1));
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.storyText.trim() === '' || formData.educationalText.trim() === '' || formData.characterDetails.trim() === '') {
        alert('لطفا متن داستان، جزئیات شخصیت‌ها و محتوای آموزشی را وارد کنید.');
        return;
    }
    if (formData.locations.length === 0) {
        alert('لطفا حداقل یک مکان اصلی برای داستان انتخاب کنید.');
        return;
    }
    onGenerate({ ...formData, numScenes });
  };
  
  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-center text-indigo-400 flex items-center justify-center gap-2"><SparklesIcon />قدم اول: اطلاعات کلی داستان</h3>
            <div>
              <label htmlFor="storyDuration" className="block text-md font-medium text-gray-300 mb-2">مدت زمان داستان</label>
              <select name="storyDuration" id="storyDuration" value={formData.storyDuration} onChange={handleChange} className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                {['1 دقیقه', '3 دقیقه', '5 دقیقه', '10 دقیقه', '15 دقیقه', '20 دقیقه', '30 دقیقه'].map(opt => <option key={opt}>{opt}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="sceneDuration" className="block text-md font-medium text-gray-300 mb-2">مدت زمان هر سکانس</label>
              <select name="sceneDuration" id="sceneDuration" value={formData.sceneDuration} onChange={handleChange} className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                {['5 ثانیه', '10 ثانیه', '15 ثانیه', '20 ثانیه', '30 ثانیه', '1 دقیقه'].map(opt => <option key={opt}>{opt}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="imageStyle" className="block text-md font-medium text-gray-300 mb-2">سبک تصاویر داستان</label>
              <select name="imageStyle" id="imageStyle" value={formData.imageStyle} onChange={handleChange} className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                {['انیمیشن سه بعدی', 'فیلم سینمایی', 'انیمیشن دو بعدی', 'انیمه'].map(opt => <option key={opt}>{opt}</option>)}
              </select>
            </div>
            <div>
                <label className="block text-md font-medium text-gray-300 mb-2">مکان های اصلی داستان (چند انتخاب)</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 p-3 bg-gray-700 border border-gray-600 rounded-xl">
                    {locationOptions.map(loc => (
                        <label key={loc} className="flex items-center gap-2 text-gray-200 cursor-pointer">
                            <input type="checkbox" value={loc} checked={formData.locations.includes(loc)} onChange={handleLocationChange} className="w-5 h-5 accent-indigo-500 bg-gray-600 rounded border-gray-500 focus:ring-indigo-500" />
                            {loc}
                        </label>
                    ))}
                </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-center text-indigo-400 flex items-center justify-center gap-2"><BookIcon />قدم دوم: متن و جزئیات داستان</h3>
            <div>
                <label htmlFor="storyText" className="block text-md font-medium text-gray-300 mb-2">متن اصلی داستان</label>
                <textarea id="storyText" name="storyText" value={formData.storyText} onChange={handleChange} rows={8} className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-500" placeholder="یکی بود یکی نبود..."></textarea>
            </div>
            <div>
                <label htmlFor="storyDetails" className="block text-md font-medium text-gray-300 mb-2">جزئیات یا ملاحظات</label>
                <textarea id="storyDetails" name="storyDetails" value={formData.storyDetails} onChange={handleChange} rows={4} className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-500" placeholder="نکات مهم، تغییرات ناگهانی داستان یا تاکیدهای خاص را اینجا بنویسید..."></textarea>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-center text-indigo-400 flex items-center justify-center gap-2"><UserGroupIcon />قدم سوم: شخصیت‌ها</h3>
             <div>
              <label htmlFor="characters" className="block text-md font-medium text-gray-300 mb-2">شخصیت‌های اصلی (خلاصه)</label>
              <input type="text" name="characters" id="characters" value={formData.characters} onChange={handleChange} className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" placeholder="مثلا: ۲ کودک و ۱ معلم" />
            </div>
            <div>
                <label htmlFor="characterDetails" className="block text-md font-medium text-gray-300 mb-2">معرفی و مشخصات شخصیت‌ها</label>
                <textarea id="characterDetails" name="characterDetails" value={formData.characterDetails} onChange={handleChange} rows={10} className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-500" placeholder="مشخصات ظاهری، اخلاقی و نقش هر شخصیت را با جزئیات بنویسید..."></textarea>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-center text-indigo-400 flex items-center justify-center gap-2"><BrainIcon/>قدم چهارم: محتوای آموزشی</h3>
            <p className="text-sm text-gray-400 text-center">متن آموزشی خود (مثلا از یک کتاب درسی یا فایل PDF) را اینجا کپی کنید.</p>
            <textarea name="educationalText" value={formData.educationalText} onChange={handleChange} rows={12} className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-500" placeholder="درس امروز درباره چرخه آب است..."></textarea>
          </div>
        );
      case 5:
        return (
            <div className="space-y-6 text-center">
                <h3 className="text-xl font-bold text-center text-indigo-400 flex items-center justify-center gap-2"><CameraIcon/>قدم آخر: تعداد صحنه‌ها</h3>
                <p className="text-sm text-gray-400">می‌خواهید داستان شما به چند قسمت تقسیم شود؟</p>
                <div className="flex items-center justify-center gap-4 py-8">
                    <input type="range" min="4" max="50" value={numScenes} onChange={(e) => setNumScenes(Number(e.target.value))} className="w-64 accent-indigo-400" />
                    <span className="font-bold text-2xl text-indigo-300 bg-indigo-900/50 rounded-full w-14 h-14 flex items-center justify-center">{numScenes}</span>
                </div>
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-800/70 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-xl max-w-2xl mx-auto">
      <form onSubmit={handleSubmit}>
        <div className="min-h-[480px]">
          {renderStepContent()}
        </div>
        
        <div className="mt-8 flex justify-between items-center">
          <button type="button" onClick={handlePrev} disabled={step === 1} className="flex items-center gap-2 px-6 py-3 bg-gray-600 text-gray-200 font-bold rounded-full hover:bg-gray-500 transition disabled:opacity-50 disabled:cursor-not-allowed">
            <ChevronRightIcon/>
            <span>قبلی</span>
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-24 h-2 bg-gray-700 rounded-full"><div className="h-2 bg-indigo-500 rounded-full transition-all duration-500" style={{width: `${(step/5)*100}%`}}></div></div>
          </div>

          {step < 5 ? (
            <button type="button" onClick={handleNext} className="flex items-center gap-2 px-6 py-3 bg-indigo-500 text-white font-bold rounded-full hover:bg-indigo-600 transition shadow-lg">
              <span>بعدی</span>
              <ChevronLeftIcon/>
            </button>
          ) : (
            <button type="submit" className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white font-bold rounded-full hover:bg-green-600 transition shadow-lg animate-pulse">
              <span>ساخت استوری‌برد</span>
              <SparklesIcon/>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};