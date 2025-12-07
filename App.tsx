import React, { useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import PlaceCard from './components/PlaceCard';
import { searchPlacesInUsui } from './services/geminiService';
import { Place } from './types';
import { MapPin, Loader2 } from 'lucide-react';

function App() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<string>("");

  const handleSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    
    // Extract a simple category label from the search term for display
    let displayLabel = "Results";
    const lower = searchTerm.toLowerCase();
    if (lower.includes('food') || lower.includes('eat')) displayLabel = "Local Eats";
    else if (lower.includes('cafe')) displayLabel = "Cafes";
    else if (lower.includes('supermarket') || lower.includes('shop')) displayLabel = "Shopping";
    else if (lower.includes('onsen') || lower.includes('hot spring')) displayLabel = "Hot Springs";
    else if (lower.includes('gym')) displayLabel = "Gyms";
    
    setCurrentCategory(displayLabel);

    try {
      // Basic Geolocation fetch if possible
      let lat, lng;
      try {
        if ("geolocation" in navigator) {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
             navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 });
          });
          lat = position.coords.latitude;
          lng = position.coords.longitude;
        }
      } catch (e) {
        console.log("Geolocation skipped or denied");
      }

      const result = await searchPlacesInUsui(searchTerm, lat, lng);
      
      if (result.places.length > 0) {
        setPlaces(result.places);
      } else {
        setPlaces([]);
      }
    } catch (err: any) {
      setError("Unable to connect to the local guide service. Please check your API key.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-stone-800 bg-transparent">
      <Header />
      
      <main className="flex-grow">
        <Hero onSearch={handleSearch} isLoading={isLoading} />

        {/* Content Area - Only visible after a search is initiated */}
        {hasSearched && (
          <div id="explore" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
            
            {/* Loading State */}
            {isLoading && (
               <div className="flex flex-col items-center justify-center py-20">
                 <Loader2 className="w-8 h-8 animate-spin text-stone-500 mb-4" />
                 <p className="text-stone-600 font-serif italic">Consulting the guide...</p>
               </div>
            )}

            {/* Error State */}
            {!isLoading && error && (
              <div className="mb-8 p-4 bg-red-50 text-red-800 rounded border border-red-100 text-center font-medium">
                {error}
              </div>
            )}

            {/* Results Grid */}
            {!isLoading && !error && (
              <>
                <div className="mb-10 flex items-center justify-between border-b border-stone-800/10 pb-4">
                  <h3 className="text-2xl font-bold text-stone-800 flex items-center font-serif">
                    <MapPin className="w-5 h-5 mr-3 text-stone-500" />
                    {currentCategory}
                  </h3>
                  <span className="text-xs font-medium text-stone-600 bg-stone-100/50 px-3 py-1 rounded-full border border-stone-800/10">
                    {places.length} RECOMMENDATIONS
                  </span>
                </div>

                {places.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {places.map((place) => (
                      <PlaceCard key={place.id} place={place} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-24 text-stone-500 bg-white/50 rounded-lg border border-dashed border-stone-300">
                    <p className="text-lg font-serif italic">No specific locations found in this area.</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#e6dbc4]/90 backdrop-blur-sm border-t border-stone-300/50 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-stone-700 font-serif font-medium mb-1">Tatami House Local Guide</p>
          <p className="text-stone-500 text-xs">
             A curated experience for our guests in Usui, Chiba.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;