import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { supabase } from '../lib/supabase';
import { Envelope } from '../components/Envelope';
import { CountdownTimer } from '../components/CountdownTimer';
import { MusicPlayer } from '../components/MusicPlayer';
import { PhotoGallery } from '../components/PhotoGallery';

export const PublicBirthdayPage = () => {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [card, setCard] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [musicPlayTrigger, setMusicPlayTrigger] = useState(false);

  useEffect(() => {
    const fetchCardData = async () => {
      setLoading(true);
      // Fetch card details
      const { data: cardData, error: cardError } = await supabase
        .from('birthday_cards')
        .select('*')
        .eq('slug', slug)
        .single();

      if (cardError || !cardData) {
        console.error('Error fetching card:', cardError);
        setLoading(false);
        return;
      }

      setCard(cardData);

      // Fetch photo gallery
      const { data: photosData, error: photosError } = await supabase
        .from('birthday_photos')
        .select('*')
        .eq('card_id', cardData.id)
        .order('order_index', { ascending: true });

      if (!photosError && photosData) {
        setPhotos(photosData);
      }
      setLoading(false);
    };

    if (slug) {
      fetchCardData();
    }
  }, [slug]);

  const handleOpenEnvelope = () => {
    setIsOpen(true);
    setMusicPlayTrigger(true);
    
    // Confetti bursts
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#ff4fa8', '#9d4edd', '#00f5d4']
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#ff4fa8', '#9d4edd', '#00f5d4']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-xl" style={{ color: 'var(--text-secondary)' }}>
        Loading...
      </div>
    );
  }

  if (!card) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
        <h1 className="text-3xl font-bold mb-4" style={{ color: 'var(--accent-pink)' }}>Halaman tidak ditemukan</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Silakan periksa kembali link ucapan Anda.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <MusicPlayer url={card.music_url} autoPlayTrigger={musicPlayTrigger} />

      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div
            key="envelope-screen"
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.5 }}
          >
            <Envelope onOpen={handleOpenEnvelope} recipientName={card.recipient_name} />
          </motion.div>
        ) : (
          <motion.div
            key="content-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-xl mx-auto px-4 py-12"
          >
            <div className="glass-panel p-6 md:p-8 text-center">
              <CountdownTimer targetDate={card.birthday_date} />
              
              <h1 
                className="text-4xl md:text-5xl font-extrabold my-6"
                style={{ 
                  fontFamily: 'var(--font-serif)', 
                  background: 'linear-gradient(135deg, var(--accent-pink), var(--accent-cyan))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                {card.headline}
              </h1>

              <div className="mb-8">
                <PhotoGallery photos={photos} />
              </div>

              <p 
                style={{ 
                  color: 'var(--text-secondary)',
                  fontSize: '1.1rem',
                  lineHeight: '1.8',
                  whiteSpace: 'pre-wrap',
                  textAlign: 'left'
                }}
                className="glass-card p-6"
              >
                {card.message}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
