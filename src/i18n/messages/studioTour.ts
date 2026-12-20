import type { Locale } from '@/i18n/config';
import type { StudioPanelId } from '@/components/studio-tour/StudioTour';
import type { TourStepId } from '@/components/studio-tour/steps';

export type StudioTourMessages = {
  loading: string;
  scrollHint: string;
  posterAlt: string;
  stepsAria: string;
  goToStepAria: (name: string) => string;
  dockAria: string;
  dock: Record<StudioPanelId, string>;
  closePanelAria: string;
  steps: Record<TourStepId, { name: string; text: string }>;
};

const en: StudioTourMessages = {
  loading: 'Loading the 3D tour…',
  scrollHint: 'Scroll up',
  posterAlt: '3D view of the studio living area, with the sofa, the round mirror and the stone wall',
  stepsAria: 'Rooms of the tour',
  goToStepAria: (name) => `Go to: ${name}`,
  dockAria: 'Studio information',
  dock: {
    photos: 'Photos',
    dates: 'Dates and price',
    about: 'The studio',
    amenities: 'Amenities',
    booking: 'Book',
  },
  closePanelAria: 'Close and return to the tour',
  steps: {
    entrance: { name: 'Entrance', text: '' },
    living: { name: 'Living area', text: 'Sofa, round table and stone wall.' },
    bedroom: { name: 'Bedroom', text: 'On the raised level, behind the pointed arch.' },
    kitchen: { name: 'Kitchen', text: 'Kitchenette, checkerboard splashback and fridge.' },
    bathroom: {
      name: 'Bathroom',
      text: 'Wooden vanity, pointed-arch window and glass shower.',
    },
    painting: {
      name: 'The painting',
      text: 'Portrait of a woman, at the back of the living area, next to the front door, behind the round table.',
    },
  },
};

const fr: StudioTourMessages = {
  loading: 'Chargement de la visite 3D…',
  scrollHint: 'Défiler vers le haut',
  posterAlt: 'Vue 3D du séjour du studio, avec le canapé, le miroir et le mur en pierre',
  stepsAria: 'Pièces de la visite',
  goToStepAria: (name) => `Aller à : ${name}`,
  dockAria: 'Informations sur le studio',
  dock: {
    photos: 'Photos',
    dates: 'Dates et prix',
    about: 'Le logement',
    amenities: 'Équipements',
    booking: 'Réserver',
  },
  closePanelAria: 'Fermer et revenir à la visite',
  steps: {
    entrance: { name: 'Entrée', text: '' },
    living: { name: 'Séjour', text: 'Canapé, table ronde et mur en pierre.' },
    bedroom: { name: 'Chambre', text: "Sur le plateau, derrière l'arche en ogive." },
    kitchen: { name: 'Cuisine', text: 'Kitchenette, crédence en damier et réfrigérateur.' },
    bathroom: {
      name: 'Salle de bain',
      text: 'Meuble vasque en bois, fenêtre en ogive et douche vitrée.',
    },
    painting: {
      name: 'Le tableau',
      text: "Portrait d'une femme, au fond du séjour, à côté de la porte d'entrée, derrière la table ronde.",
    },
  },
};

const he: StudioTourMessages = {
  loading: 'הסיור בתלת־ממד נטען…',
  scrollHint: 'גללו למעלה',
  posterAlt: 'הדמיית תלת־ממד של הסלון בסטודיו, עם הספה, המראה וקיר האבן',
  stepsAria: 'החדרים בסיור',
  goToStepAria: (name) => `מעבר אל: ${name}`,
  dockAria: 'מידע על הסטודיו',
  dock: {
    photos: 'תמונות',
    dates: 'תאריכים ומחיר',
    about: 'על הסטודיו',
    amenities: 'מתקנים',
    booking: 'הזמנה',
  },
  closePanelAria: 'סגירה וחזרה לסיור',
  steps: {
    entrance: { name: 'כניסה', text: '' },
    living: { name: 'סלון', text: 'ספה, שולחן עגול וקיר אבן.' },
    bedroom: { name: 'חדר שינה', text: 'על המפלס המוגבה, מאחורי הקשת המחודדת.' },
    kitchen: { name: 'מטבח', text: 'מטבחון, חיפוי קיר בדוגמת שחמט ומקרר.' },
    bathroom: { name: 'חדר רחצה', text: 'ארון כיור מעץ, חלון בצורת קשת מחודדת ומקלחון זכוכית.' },
    painting: {
      name: 'הציור',
      text: 'דיוקן של אישה בקצה הסלון, ליד דלת הכניסה, מאחורי השולחן העגול.',
    },
  },
};

export const studioTourMessages: Record<Locale, StudioTourMessages> = { en, fr, he };
