import React from 'react';
import { WhatsappLogo } from '@phosphor-icons/react';

export default function WhatsAppFAB() {
  return (
    <a
      href="https://wa.me/6282126376545"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp TomSpeed"
      data-testid="whatsapp-fab"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center shadow-lg shadow-green-500/30 transition-all duration-300 hover:scale-110"
    >
      <WhatsappLogo size={28} weight="fill" className="text-white" />
    </a>
  );
}
