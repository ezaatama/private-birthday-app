import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const PhotoGallery = ({ photos }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!photos || photos.length === 0) return null;

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % photos.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + photos.length) % photos.length);
  };

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      maxWidth: '500px',
      margin: '0 auto',
      height: '350px',
      borderRadius: '20px',
      overflow: 'hidden',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
    }}>
      <AnimatePresence initial={false} mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.4 }}
          style={{
            width: '100%',
            height: '100%',
            backgroundImage: `url(${photos[currentIndex].photo_url})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'flex-end',
            position: 'absolute',
            top: 0,
            left: 0
          }}
        >
          {photos[currentIndex].caption && (
            <div style={{
              width: '100%',
              background: 'linear-gradient(to top, rgba(10, 5, 27, 0.95), transparent)',
              padding: '24px 20px 16px 20px',
              color: 'white',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.95rem',
              fontWeight: 500
            }}>
              {photos[currentIndex].caption}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {photos.length > 1 && (
        <>
          <button 
            onClick={prevSlide}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'rgba(10, 5, 27, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'white',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 10
            }}
          >
            <ChevronLeft size={20} />
          </button>
          
          <button 
            onClick={nextSlide}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'rgba(10, 5, 27, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'white',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 10
            }}
          >
            <ChevronRight size={20} />
          </button>

          {/* Dots Indicator */}
          <div style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: 'rgba(0,0,0,0.5)',
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: '0.75rem',
            color: 'white',
            zIndex: 10
          }}>
            {currentIndex + 1} / {photos.length}
          </div>
        </>
      )}
    </div>
  );
};
