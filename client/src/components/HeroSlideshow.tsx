import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import concertImage1 from "@assets/generated_images/Concert_stage_with_crowd_5b269ec3.png";
import concertImage2 from "@assets/generated_images/K-pop_concert_LED_stage_37b65f25.png";
import concertImage3 from "@assets/generated_images/Music_festival_night_stage_0c2b2052.png";

const slideImages = [
  {
    url: concertImage1,
    title: "Konser Rock Spektakuler",
    subtitle: "Pengalaman musik yang tak terlupakan"
  },
  {
    url: concertImage2,
    title: "K-pop Live Experience",
    subtitle: "Teknologi panggung terdepan dunia"
  },
  {
    url: concertImage3,
    title: "Festival Musik Indonesia",
    subtitle: "Artis internasional terbaik 2025"
  }
];

export default function HeroSlideshow() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideImages.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const currentImage = slideImages[currentSlide];

  return (
    <div className="relative h-[600px] overflow-hidden">
      {/* Background Images */}
      {slideImages.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentSlide ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={slide.url}
            alt={slide.title}
            className="w-full h-full object-cover"
          />
          {/* Dark Overlay for text readability */}
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
      ))}

      {/* Content Overlay */}
      <div className="relative z-10 flex items-center justify-center h-full text-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg">
            Konser Terbesar Indonesia
          </h1>
          <p className="text-xl md:text-2xl mb-2 opacity-90 drop-shadow-md">
            {currentImage.subtitle}
          </p>
          <p className="text-lg md:text-xl mb-8 opacity-80 drop-shadow-md">
            Nikmati pengalaman konser internasional terbaik 2025-2026
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-white text-purple-600 hover:bg-gray-100 font-semibold px-8 shadow-lg"
              data-testid="button-view-all-concerts"
            >
              Lihat Semua Konser
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="border-white text-white hover:bg-white hover:text-purple-600 font-semibold px-8 shadow-lg backdrop-blur-sm"
              data-testid="button-vip-info"
            >
              Info Tiket VIP
            </Button>
          </div>
        </div>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
        {slideImages.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide 
                ? "bg-white scale-125" 
                : "bg-white/50 hover:bg-white/75"
            }`}
            data-testid={`slide-indicator-${index}`}
          />
        ))}
      </div>

      {/* Image Info Badge */}
      <div className="absolute top-6 right-6 z-20">
        <div className="bg-black/50 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm">
          {currentImage.title}
        </div>
      </div>
    </div>
  );
}