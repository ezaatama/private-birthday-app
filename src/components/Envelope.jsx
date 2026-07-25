import React from 'react';
import { motion } from 'framer-motion';
import { MailOpen } from 'lucide-react';

export const Envelope = ({ onOpen, recipientName }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <h1 className="text-4xl md:text-5xl font-extrabold mb-2" style={{ fontFamily: 'var(--font-serif)', color: 'var(--accent-pink)' }}>
          Ada pesan spesial untukmu!
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Spesial untuk <strong>{recipientName || 'kamu'}</strong></p>
      </motion.div>

      <div className="envelope-wrapper float-animation" onClick={onOpen}>
        <div className="envelope">
          <div className="envelope-flap"></div>
          <div className="envelope-pocket"></div>
          <div className="envelope-letter">
            <MailOpen size={36} color="var(--accent-pink)" className="mb-2" />
            <span style={{ 
              fontFamily: 'var(--font-sans)', 
              fontWeight: 700, 
              color: '#2b1f54', 
              fontSize: '1rem',
              textAlign: 'center'
            }}>
              Klik untuk Membuka ❤️
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
