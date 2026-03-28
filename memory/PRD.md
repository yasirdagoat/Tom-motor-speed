# TomSpeed Levin Motor Sport - Website MVP

## Problem Statement
Build MVP website for BENGKEL MOBIL TOMSPEED LEVIN MOTOR SPORT in Bandung, Indonesia. Dark themed, bilingual (ID/EN), Stripe payment, Google Maps, WhatsApp integration.

## Architecture
- **Backend**: FastAPI + MongoDB (motor) + emergentintegrations (Stripe)
- **Frontend**: React + Tailwind CSS + Framer Motion + Shadcn UI + Phosphor Icons
- **Database**: MongoDB collections: products, orders, payment_transactions, bookings, contacts

## User Personas
- Car owners in Bandung seeking auto repair services
- Customers wanting to buy spare parts online
- Workshop admin managing bookings and orders

## Core Requirements
- Landing page with hero, services, testimonials, map
- Services listing page
- Spare parts catalog with Stripe checkout
- Service booking form with calendar
- Contact page with Google Maps embed
- Bilingual support (ID/EN) with toggle
- WhatsApp integration

## What's Been Implemented (March 28, 2025)
- Full landing page with hero, services preview, testimonials, Google Maps
- Services page with 8 services listed
- Spare parts catalog (8 products seeded) with search/filter
- Shopping cart with quantity controls
- Stripe checkout integration (IDR currency)
- Checkout success page with payment status polling
- Booking form with Calendar date picker, Select dropdowns
- Contact page with map, form, WhatsApp link
- About page with stats
- Bilingual toggle (Indonesian/English)
- WhatsApp floating action button
- Dark theme with Racing Red (#E63946), Navy (#1D3557), Amber (#F4A261)
- Rajdhani + Inter fonts, glassmorphism cards, framer-motion animations

## Prioritized Backlog
### P0 (Done)
- All core pages and flows implemented

### P1 (Next)
- Admin panel for managing products, orders, bookings
- Image upload for products (Cloudinary)
- Order history for customers
- Email notifications for bookings

### P2 (Future)
- QRIS/Midtrans payment integration
- Customer accounts/auth
- SEO optimization
- Product reviews
