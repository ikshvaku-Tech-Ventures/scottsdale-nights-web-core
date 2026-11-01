export interface ChronoChapter {
  id: string;
  timeCode: string;
  period: string;
  phaseTitle: string;
  headline: string;
  subheadline: string;
  bpm: string;
  energyLevel: string;
  ambientGlow: string;
  accentHex: string;
  defaultVideo: string;
  defaultPoster: string;
  venueIds: string[];
  bookingCategory: string;
}

export interface ItineraryStop {
  id: string;
  timeCode: string;
  title: string;
  category: string;
  perk: string;
  image: string;
}

export interface NightArchetype {
  id: string;
  name: string;
  badge: string;
  tagline: string;
  guestProfile: string;
  stops: ItineraryStop[];
}

export const CHRONO_CHAPTERS: ChronoChapter[] = [
  {
    id: 'dawn-fairways',
    timeCode: '09:00',
    period: 'AM • DESERT SUNRISE',
    phaseTitle: 'Fairways & Mountain Air',
    headline: 'Tee Off on Granite Boulders.',
    subheadline:
      'Private Sprinter pickup to Troon North, Grayhawk & We-Ko-Pa championship fairways—or military-grade Tomcar ATV runs through the Sonoran backcountry.',
    bpm: '96 BPM • MORNING CHILL',
    energyLevel: 'ELEVATED DAYTIME',
    ambientGlow: 'radial-gradient(circle at 55% 40%, rgba(255, 255, 255, 0.08), transparent 65%)',
    accentHex: '#EAE6DF',
    defaultVideo:
      'https://storage.googleapis.com/msgsndr/X6qJ3B6DX2gMthYbfVYp/media/688e7ba16f7cfeb6fb05e6ed.mp4',
    defaultPoster:
      'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/682b1ca99b8ed345907cf9ca.jpeg',
    venueIds: [
      'troon-north',
      'grayhawk',
      'wekopa',
      'phoenician-golf',
      'boulders-golf',
      'desert-wolf',
      'topgolf-mavrix',
    ],
    bookingCategory: 'Championship Golf Tee Times & Transport',
  },
  {
    id: 'dayclub-splash',
    timeCode: '14:00',
    period: 'PM • POOLSIDE OASIS',
    phaseTitle: 'Dayclubs & Rooftop Cabanas',
    headline: 'Champagne Showers Under the Sun.',
    subheadline:
      'Vegas-scale pool parties at Maya Dayclub, rooftop WET Deck cabanas at W Scottsdale, Allegra at The REMI, and open-air patio towers at Bottled Blonde.',
    bpm: '124 BPM • IBIZA HOUSE',
    energyLevel: 'HIGH-VOLTAGE SUN',
    ambientGlow: 'radial-gradient(circle at 50% 35%, rgba(200, 220, 240, 0.1), transparent 70%)',
    accentHex: '#EAE6DF',
    defaultVideo:
      'https://storage.googleapis.com/msgsndr/X6qJ3B6DX2gMthYbfVYp/media/6907c21f05f275664f4b4861.mp4',
    defaultPoster:
      'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/68a4ee5f999740b2406d8d08.png',
    venueIds: [
      'maya',
      'cottontail',
      'allegra',
      'bottledblonde',
      'boondocks',
      '50shades',
      'valley-ho',
      'w-scottsdale',
    ],
    bookingCategory: 'VIP Bottle Service & Club Table',
  },
  {
    id: 'mansion-twilight',
    timeCode: '17:30',
    period: 'PM • TWILIGHT SANCTUARY',
    phaseTitle: '200+ Private Estates & Five-Star Suites',
    headline: 'Your Private Resort Compound.',
    subheadline:
      'Retreat to 200+ GoodNight Stay luxury mansions in Scottsdale & Nashville or five-star Camelback suites—complete with private chefs, stocked bars & Polestar 2 EVs.',
    bpm: '110 BPM • SUNSET LOUNGE',
    energyLevel: 'PRIVATE SANCTUARY',
    ambientGlow: 'radial-gradient(circle at 50% 40%, rgba(220, 200, 180, 0.08), transparent 65%)',
    accentHex: '#EAE6DF',
    defaultVideo:
      'https://storage.googleapis.com/msgsndr/X6qJ3B6DX2gMthYbfVYp/media/6941c013dd15228607c9c276.mp4',
    defaultPoster:
      'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/688e69204f59c8996560a01e.jpeg',
    venueIds: [
      'the-remi',
      'w-scottsdale',
      'phoenician-hotel',
      'sanctuary',
      'four-seasons',
      'fairmont-princess',
      'omni-montelucia',
    ],
    bookingCategory: '200+ Luxury Mansion / Airbnb Stay (Scottsdale & Nashville)',
  },
  {
    id: 'supper-theater',
    timeCode: '20:30',
    period: 'PM • CANDLELIT SUPPER CLUB',
    phaseTitle: 'Supper Clubs & Power Steakhouses',
    headline: 'Fire Dancers, A5 Wagyu & Caviar.',
    subheadline:
      'Walk straight into prime 8:30 PM tables at Toca Madera, CATCH, Steak 44, Mastro’s City Hall, Nobu, Maple & Ash, and Shiv Supper Club.',
    bpm: '118 BPM • DEEP SUPPER HOUSE',
    energyLevel: 'SEDUCTIVE THEATER',
    ambientGlow: 'radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.07), transparent 70%)',
    accentHex: '#EAE6DF',
    defaultVideo:
      'https://storage.googleapis.com/msgsndr/X6qJ3B6DX2gMthYbfVYp/media/68a8e3edf2837e2640ee82bc.mp4',
    defaultPoster:
      'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/6809dfc541e8e4da270afd73.jpeg',
    venueIds: [
      'toca-madera',
      'catch',
      'steak-44',
      'mastros',
      'maple-ash',
      'nobu',
      'ocean-44',
      'shiv',
      'cala',
      'elephante',
    ],
    bookingCategory: 'Fine Dining & Steakhouse Reservation',
  },
  {
    id: 'midnight-apex',
    timeCode: '23:30',
    period: 'PM • VELVET ROPE PEAK',
    phaseTitle: 'Mainstage Superclubs & Bottle Parades',
    headline: 'Own the Center Ring.',
    subheadline:
      'Zero-wait host escort past the velvet rope into Owner’s Stage Boxes at CAKE, Riot House, El Hefe, and Whiskey Row—with aerialists, pyro & champagne parades.',
    bpm: '128 BPM • MAINSTAGE PEAK',
    energyLevel: 'MAXIMUM EUPHORIA',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(255, 255, 255, 0.1), transparent 70%)',
    accentHex: '#EAE6DF',
    defaultVideo:
      'https://storage.googleapis.com/msgsndr/X6qJ3B6DX2gMthYbfVYp/media/69055603edf4201ab8a258d5.mp4',
    defaultPoster:
      'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/67d4a48884fb349e2d716bc6.jpeg',
    venueIds: [
      'cake',
      'riothouse',
      'elhefe',
      'whiskeyrow',
      'casaamigos',
      'hifi',
      'almostfamous',
      'tellyourfriends-night',
      'district',
    ],
    bookingCategory: 'VIP Bottle Service & Club Table',
  },
  {
    id: 'global-jetset',
    timeCode: '02:00',
    period: 'AM • GLOBAL HORIZONS',
    phaseTitle: '28 Global Nightlife Capitals',
    headline: 'Scottsdale to Vegas, Miami, Ibiza & Dubai.',
    subheadline:
      'One private concierge number unlocks OMNIA & XS in Las Vegas, E11EVEN & LIV in Miami, Hï & Ushuaïa in Ibiza, Armani/Privé in Dubai, and Scorpios in Mykonos.',
    bpm: '130 BPM • AFTERHOURS TECH',
    energyLevel: 'BORDERLESS VIP',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(255, 255, 255, 0.08), transparent 65%)',
    accentHex: '#EAE6DF',
    defaultVideo:
      'https://storage.googleapis.com/msgsndr/X6qJ3B6DX2gMthYbfVYp/media/68836d349353ce52071c9c43.mp4',
    defaultPoster:
      'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://storage.googleapis.com/msgsndr/X6qJ3B6DX2gMthYbfVYp/media/68838e9d3f0c62e728d98970.jpeg',
    venueIds: [
      'cake',
      'riothouse',
      'toca-madera',
      'catch',
      'w-scottsdale',
      'state-farm-suns',
      'talking-stick-amp',
    ],
    bookingCategory: 'VIP Bottle Service & Club Table',
  },
];

export const NIGHT_ARCHETYPES: NightArchetype[] = [
  {
    id: 'bachelorette-crown',
    name: 'The Bachelorette Crown',
    badge: 'MOST REQUESTED FOR BRIDES',
    tagline: 'Rosé towers, poolside cabanas, fire-dancer dinner & custom LED club parade.',
    guestProfile: '8–16 Ladies • Full Weekend Takeover',
    stops: [
      {
        id: 'stop-villa',
        timeCode: '14:00',
        title: 'GoodNight Stay Pool Mansion + Balloon Staging',
        category: 'Private Villa Compound',
        perk: '10% Off + Pre-Stocked Rosé & Tequila Bar',
        image:
          'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/688e69204f59c8996560a01e.jpeg',
      },
      {
        id: 'stop-toca',
        timeCode: '20:30',
        title: 'Toca Madera or CATCH Scottsdale',
        category: 'Supper Club Dinner',
        perk: 'Fire Performers, Truffle Quesadillas & Sparkler Dessert',
        image:
          'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/6809dfc541e8e4da270afd73.jpeg',
      },
      {
        id: 'stop-cake',
        timeCode: '23:30',
        title: 'CAKE Nightclub or El Hefe Center Booth',
        category: 'Mainstage VIP Table',
        perk: 'Custom “Bride” LED Screen Drop + Escorted Entry',
        image:
          'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/67d4a48884fb349e2d716bc6.jpeg',
      },
    ],
  },
  {
    id: 'bachelor-alpha',
    name: 'The Bachelor Alpha Protocol',
    badge: 'ULTIMATE GUYS TRIP',
    tagline: 'Championship desert golf, wood-fired Wagyu & mainstage DJ booth takeover.',
    guestProfile: '8–20 Gentlemen • High-Octane Itinerary',
    stops: [
      {
        id: 'stop-golf',
        timeCode: '09:00',
        title: 'Troon North or Grayhawk Championship Round',
        category: 'Morning Tee-Off',
        perk: 'Priority Tee Times + Private Sprinter Chauffeur',
        image:
          'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/682b1ca99b8ed345907cf9ca.jpeg',
      },
      {
        id: 'stop-steak',
        timeCode: '20:30',
        title: 'Steak 44 or Mastro’s City Hall',
        category: 'Power Steakhouse',
        perk: 'USDA Prime Tomahawks, Seafood Towers & Bourbon',
        image:
          'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/68a8dc43b199f3d3ccf9d55a.png',
      },
      {
        id: 'stop-riot',
        timeCode: '23:30',
        title: 'Riot House or Whiskey Row 360° Stage Box',
        category: 'Owner’s Box Bottle Service',
        perk: 'Stage-Side Booth + Zero-Wait Velvet Rope Escort',
        image:
          'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/68363526b09b4341b16691d5.png',
      },
    ],
  },
  {
    id: 'sunday-trilogy',
    name: 'The Sunday Funday Trilogy',
    badge: 'OLD TOWN LEGEND',
    tagline: '11 hours of non-stop day-to-night bottle service across 3 iconic Saddlebag doors.',
    guestProfile: '6–20 Guests • 3:00 PM to 2:00 AM',
    stops: [
      {
        id: 'stop-bb',
        timeCode: '15:00',
        title: 'Bottled Blonde Open-Air Patio',
        category: 'Act I • Afternoon Kickoff',
        perk: '100-oz Drink Towers & Covered Patio Booth',
        image:
          'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/67d4a4881b97aca2dcfd921d.jpeg',
      },
      {
        id: 'stop-hefe',
        timeCode: '19:00',
        title: 'El Hefe “Super Sunday” Fiesta',
        category: 'Act II • Sunset Surge',
        perk: 'Confetti Blasts, Clase Azul & Mainfloor Pit',
        image:
          'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/67d4a4881b97ac1c7afd921e.jpeg',
      },
      {
        id: 'stop-riot-sun',
        timeCode: '22:00',
        title: 'Riot House Late-Night Finale',
        category: 'Act III • Midnight Climax',
        perk: 'Headliner DJ Set & Center VIP Banquette',
        image:
          'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/68363526b09b4341b16691d5.png',
      },
    ],
  },
];
