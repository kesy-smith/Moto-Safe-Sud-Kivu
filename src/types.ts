export type Language = 'FR' | 'SW' | 'EN';

export interface Driver {
  id: string;
  name: string;
  phone: string;
  plate: string;
  isRecent?: boolean;
}

export interface Trip {
  id: string;
  driver: Driver;
  destination: string;
  startTime: number;
}

export const TRANSLATIONS = {
  FR: {
    title: 'Moto Safe Sud-Kivu',
    startTrip: 'Commencer un trajet',
    emergency: 'URGENCE SOS',
    registerDriver: 'Enregistrer un chauffeur',
    driverName: 'Nom du chauffeur',
    phoneNumber: 'Numéro de téléphone',
    plateNumber: 'Plaque ou Identifiant',
    save: 'Enregistrer',
    destination: 'Destination',
    shareTrip: 'Partager le trajet',
    tripMessage: 'Je suis sur une moto avec {name}, téléphone {phone}, en direction de {dest}.',
    sosMessage: 'URGENCE! J\'ai besoin d\'aide. Ma position: {loc}. Je suis avec le chauffeur {name}, plaque {plate}.',
    recentDrivers: 'Chauffeurs récents',
    noDrivers: 'Aucun chauffeur enregistré',
    back: 'Retour',
    settings: 'Paramètres',
    language: 'Langue',
    shareViaSms: 'Partager par SMS',
    shareViaWhatsapp: 'Partager par WhatsApp',
    currentTrip: 'Trajet en cours',
    endTrip: 'Terminer le trajet',
    unknown: 'Inconnu',
    viewOnMap: 'Ma position sur la carte',
    gpsError: 'Veuillez activer le GPS',
  },
  SW: {
    title: 'Moto Safe Sud-Kivu',
    startTrip: 'Anza safari',
    emergency: 'DHARURA SOS',
    registerDriver: 'Sajili dereva',
    driverName: 'Jina la dereva',
    phoneNumber: 'Nambari ya simu',
    plateNumber: 'Nambari ya pikipiki',
    save: 'Hifadhi',
    destination: 'Mahali unapoenda',
    shareTrip: 'Shiriki safari',
    tripMessage: 'Niko kwenye pikipiki na {name}, simu {phone}, naenda {dest}.',
    sosMessage: 'DHARURA! Nahitaji msaada. Mahali nilipo: {loc}. Niko na dereva {name}, nambari {plate}.',
    recentDrivers: 'Madereva wa hivi karibuni',
    noDrivers: 'Hakuna dereva aliyesajiliwa',
    back: 'Rudi',
    settings: 'Mipangilio',
    language: 'Lugha',
    shareViaSms: 'Shiriki kwa SMS',
    shareViaWhatsapp: 'Shiriki kwa WhatsApp',
    currentTrip: 'Safari inayoendelea',
    endTrip: 'Maliza safari',
    unknown: 'Haijulikani',
    viewOnMap: 'Mahali pangu kwenye ramani',
    gpsError: 'Tafadhali washa GPS',
  },
  EN: {
    title: 'Moto Safe Sud-Kivu',
    startTrip: 'Start a trip',
    emergency: 'SOS EMERGENCY',
    registerDriver: 'Register a driver',
    driverName: 'Driver name',
    phoneNumber: 'Phone number',
    plateNumber: 'Plate or ID',
    save: 'Save',
    destination: 'Destination',
    shareTrip: 'Share trip',
    tripMessage: 'I am on a motorcycle with {name}, phone {phone}, going to {dest}.',
    sosMessage: 'EMERGENCY! I need help. My location: {loc}. I am with driver {name}, plate {plate}.',
    recentDrivers: 'Recent drivers',
    noDrivers: 'No registered drivers',
    back: 'Back',
    settings: 'Settings',
    language: 'Language',
    shareViaSms: 'Share via SMS',
    shareViaWhatsapp: 'Share via WhatsApp',
    currentTrip: 'Active trip',
    endTrip: 'End trip',
    unknown: 'Unknown',
    viewOnMap: 'My location on the map',
    gpsError: 'Please enable GPS',
  }
};
