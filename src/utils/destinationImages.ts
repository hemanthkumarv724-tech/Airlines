// Compressed WebP destination & cabin imagery with responsive srcSet (640w sm + 1280w full).
// Total bundle weight slashed from ~18MB JPGs to ~750KB sm / ~2.5MB full WebP.

import heroBanner from '../assets/images/webp/skywings_hero_banner_1797949269424.webp';
import heroBannerSm from '../assets/images/webp/skywings_hero_banner_1797949269424-sm.webp';

import blrImg from '../assets/images/webp/dest_bengaluru_vidhana_1797952271164.webp';
import blrImgSm from '../assets/images/webp/dest_bengaluru_vidhana_1797952271164-sm.webp';
import bomImg from '../assets/images/webp/dest_mumbai_gateway_1797950744982.webp';
import bomImgSm from '../assets/images/webp/dest_mumbai_gateway_1797950744982-sm.webp';
import delImg from '../assets/images/webp/dest_delhi_indiagate_1797952271660.webp';
import delImgSm from '../assets/images/webp/dest_delhi_indiagate_1797952271660-sm.webp';
import hydImg from '../assets/images/webp/dest_hyderabad_charminar_1797950742537.webp';
import hydImgSm from '../assets/images/webp/dest_hyderabad_charminar_1797950742537-sm.webp';
import maaImg from '../assets/images/webp/dest_chennai_marina_1797952272907.webp';
import maaImgSm from '../assets/images/webp/dest_chennai_marina_1797952272907-sm.webp';
import tirImg from '../assets/images/webp/dest_tirupati_hills_1797949270112.webp';
import tirImgSm from '../assets/images/webp/dest_tirupati_hills_1797949270112-sm.webp';
import ccuImg from '../assets/images/webp/dest_kolkata_victoria_1797952274431.webp';
import ccuImgSm from '../assets/images/webp/dest_kolkata_victoria_1797952274431-sm.webp';
import goiImg from '../assets/images/webp/dest_goa_beach_1797952298345.webp';
import goiImgSm from '../assets/images/webp/dest_goa_beach_1797952298345-sm.webp';
import cokImg from '../assets/images/webp/dest_kochi_nets_1797952297858.webp';
import cokImgSm from '../assets/images/webp/dest_kochi_nets_1797952297858-sm.webp';
import dxbImg from '../assets/images/webp/dest_dubai_skyline_1797949270197.webp';
import dxbImgSm from '../assets/images/webp/dest_dubai_skyline_1797949270197-sm.webp';
import lhrImg from '../assets/images/webp/dest_london_thames_1797949270366.webp';
import lhrImgSm from '../assets/images/webp/dest_london_thames_1797949270366-sm.webp';
import cdgImg from '../assets/images/webp/dest_paris_eiffel_1797952298901.webp';
import cdgImgSm from '../assets/images/webp/dest_paris_eiffel_1797952298901-sm.webp';
import jfkImg from '../assets/images/webp/dest_newyork_skyline_1797949272486.webp';
import jfkImgSm from '../assets/images/webp/dest_newyork_skyline_1797949272486-sm.webp';
import sinImg from '../assets/images/webp/dest_singapore_bay_1797949271894.webp';
import sinImgSm from '../assets/images/webp/dest_singapore_bay_1797949271894-sm.webp';
import hndImg from '../assets/images/webp/dest_tokyo_skyline_1797952299018.webp';
import hndImgSm from '../assets/images/webp/dest_tokyo_skyline_1797952299018-sm.webp';
import sydImg from '../assets/images/webp/dest_sydney_opera_1797952300122.webp';
import sydImgSm from '../assets/images/webp/dest_sydney_opera_1797952300122-sm.webp';

import cabinEconomyImg from '../assets/images/webp/cabin_economy_1797950744396.webp';
import cabinEconomySm from '../assets/images/webp/cabin_economy_1797950744396-sm.webp';
import cabinPremiumEconomyImg from '../assets/images/webp/cabin_premium_economy_1797950745692.webp';
import cabinPremiumEconomySm from '../assets/images/webp/cabin_premium_economy_1797950745692-sm.webp';
import cabinBusinessImg from '../assets/images/webp/cabin_business_1797950743523.webp';
import cabinBusinessSm from '../assets/images/webp/cabin_business_1797950743523-sm.webp';
import cabinFirstClassImg from '../assets/images/webp/cabin_first_class_1797950747667.webp';
import cabinFirstClassSm from '../assets/images/webp/cabin_first_class_1797950747667-sm.webp';

import { CabinClass } from '../types';

export interface ResponsiveImageAsset {
  src: string;
  sm: string;
  srcSet: string;
  alt: string;
}

export const HERO_BANNER_IMAGE = heroBanner;
export const HERO_BANNER_SRCSET = `${heroBannerSm} 640w, ${heroBanner} 1280w`;

export const CABIN_IMAGES: Record<CabinClass, string> = {
  economy: cabinEconomyImg,
  premiumEconomy: cabinPremiumEconomyImg,
  business: cabinBusinessImg,
  firstClass: cabinFirstClassImg,
};

export const CABIN_IMAGE_ASSETS: Record<CabinClass, ResponsiveImageAsset> = {
  economy: {
    src: cabinEconomyImg,
    sm: cabinEconomySm,
    srcSet: `${cabinEconomySm} 640w, ${cabinEconomyImg} 1280w`,
    alt: 'Economy cabin interior seating',
  },
  premiumEconomy: {
    src: cabinPremiumEconomyImg,
    sm: cabinPremiumEconomySm,
    srcSet: `${cabinPremiumEconomySm} 640w, ${cabinPremiumEconomyImg} 1280w`,
    alt: 'Premium Economy extra-legroom cabin interior',
  },
  business: {
    src: cabinBusinessImg,
    sm: cabinBusinessSm,
    srcSet: `${cabinBusinessSm} 640w, ${cabinBusinessImg} 1280w`,
    alt: 'Business Class lie-flat privacy pods',
  },
  firstClass: {
    src: cabinFirstClassImg,
    sm: cabinFirstClassSm,
    srcSet: `${cabinFirstClassSm} 640w, ${cabinFirstClassImg} 1280w`,
    alt: 'First Class enclosed luxury suite',
  },
};

export const DESTINATION_IMAGE_ASSETS: Record<string, ResponsiveImageAsset> = {
  BLR: { src: blrImg, sm: blrImgSm, srcSet: `${blrImgSm} 640w, ${blrImg} 1280w`, alt: 'Vidhana Soudha, Bengaluru' },
  BOM: { src: bomImg, sm: bomImgSm, srcSet: `${bomImgSm} 640w, ${bomImg} 1280w`, alt: 'Gateway of India, Mumbai' },
  DEL: { src: delImg, sm: delImgSm, srcSet: `${delImgSm} 640w, ${delImg} 1280w`, alt: 'India Gate, New Delhi' },
  HYD: { src: hydImg, sm: hydImgSm, srcSet: `${hydImgSm} 640w, ${hydImg} 1280w`, alt: 'Charminar, Hyderabad' },
  MAA: { src: maaImg, sm: maaImgSm, srcSet: `${maaImgSm} 640w, ${maaImg} 1280w`, alt: 'Marina Beach, Chennai' },
  TIR: { src: tirImg, sm: tirImgSm, srcSet: `${tirImgSm} 640w, ${tirImg} 1280w`, alt: 'Tirumala hills, Tirupati' },
  CCU: { src: ccuImg, sm: ccuImgSm, srcSet: `${ccuImgSm} 640w, ${ccuImg} 1280w`, alt: 'Victoria Memorial, Kolkata' },
  GOI: { src: goiImg, sm: goiImgSm, srcSet: `${goiImgSm} 640w, ${goiImg} 1280w`, alt: 'Golden beach in Goa' },
  COK: { src: cokImg, sm: cokImgSm, srcSet: `${cokImgSm} 640w, ${cokImg} 1280w`, alt: 'Chinese fishing nets in Kochi' },
  DXB: { src: dxbImg, sm: dxbImgSm, srcSet: `${dxbImgSm} 640w, ${dxbImg} 1280w`, alt: 'Burj Khalifa skyline, Dubai' },
  LHR: { src: lhrImg, sm: lhrImgSm, srcSet: `${lhrImgSm} 640w, ${lhrImg} 1280w`, alt: 'Tower Bridge and Thames, London' },
  LGW: { src: lhrImg, sm: lhrImgSm, srcSet: `${lhrImgSm} 640w, ${lhrImg} 1280w`, alt: 'Tower Bridge and Thames, London' },
  CDG: { src: cdgImg, sm: cdgImgSm, srcSet: `${cdgImgSm} 640w, ${cdgImg} 1280w`, alt: 'Eiffel Tower, Paris' },
  JFK: { src: jfkImg, sm: jfkImgSm, srcSet: `${jfkImgSm} 640w, ${jfkImg} 1280w`, alt: 'Manhattan skyline, New York' },
  EWR: { src: jfkImg, sm: jfkImgSm, srcSet: `${jfkImgSm} 640w, ${jfkImg} 1280w`, alt: 'Manhattan skyline, New York' },
  SIN: { src: sinImg, sm: sinImgSm, srcSet: `${sinImgSm} 640w, ${sinImg} 1280w`, alt: 'Marina Bay Sands, Singapore' },
  HND: { src: hndImg, sm: hndImgSm, srcSet: `${hndImgSm} 640w, ${hndImg} 1280w`, alt: 'Tokyo skyline with Mount Fuji' },
  SYD: { src: sydImg, sm: sydImgSm, srcSet: `${sydImgSm} 640w, ${sydImg} 1280w`, alt: 'Sydney Opera House and Harbour' },
};

export const DESTINATION_IMAGES: Record<string, string> = Object.fromEntries(
  Object.entries(DESTINATION_IMAGE_ASSETS).map(([code, asset]) => [code, asset.src])
);

export const DESTINATION_FALLBACK_GRADIENTS: Record<string, string> = {
  DEL: 'from-[#0B1F3A] via-[#133A63] to-[#0284C7]',
  BOM: 'from-[#0C2340] via-[#0F4C81] to-[#38BDF8]',
  HYD: 'from-[#0A1E36] via-[#1C4E80] to-[#0EA5E9]',
  GOI: 'from-[#0B3954] via-[#087E8B] to-[#38BDF8]',
  BLR: 'from-[#0B1F3A] via-[#1E3A5F] to-[#0284C7]',
  MAA: 'from-[#0C2340] via-[#0B5A7A] to-[#0EA5E9]',
  CCU: 'from-[#0F2942] via-[#1A4B75] to-[#0284C7]',
  COK: 'from-[#0B3954] via-[#0B5A7A] to-[#0284C7]',
  CDG: 'from-[#0B1F3A] via-[#274690] to-[#38BDF8]',
  BKK: 'from-[#082F49] via-[#0369A1] to-[#0EA5E9]',
  DOH: 'from-[#0B1F3A] via-[#164E63] to-[#0284C7]',
  FRA: 'from-[#0F172A] via-[#1E3A5F] to-[#0284C7]',
  HND: 'from-[#0A192F] via-[#1E40AF] to-[#38BDF8]',
  SYD: 'from-[#0B3954] via-[#0284C7] to-[#38BDF8]',
  DEFAULT: 'from-[#0B1F3A] via-[#133A63] to-[#0284C7]',
};

export function getDestinationImage(airportCode?: string): string | null {
  if (!airportCode) return null;
  return DESTINATION_IMAGES[airportCode.toUpperCase()] || null;
}

export function getDestinationAsset(airportCode?: string): ResponsiveImageAsset | null {
  if (!airportCode) return null;
  return DESTINATION_IMAGE_ASSETS[airportCode.toUpperCase()] || null;
}

export function getDestinationGradient(airportCode?: string): string {
  if (!airportCode) return DESTINATION_FALLBACK_GRADIENTS.DEFAULT;
  return DESTINATION_FALLBACK_GRADIENTS[airportCode.toUpperCase()] || DESTINATION_FALLBACK_GRADIENTS.DEFAULT;
}
