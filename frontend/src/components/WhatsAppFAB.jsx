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
      className="fixed top-3.5 right-3.5 z-50 w-9 h-9 bg-green-600 hover:bg-green-700 rounded-full flex items-center justify-center transition-colors"
    >
      <WhatsappLogo size={22} weight="fill" className="text-white" />
    </a>
  );
}
