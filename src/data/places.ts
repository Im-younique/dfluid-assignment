// 섹션 3 장소 카드 8개. 문구·연도·대륙은 docs/CONTENT.md, 이미지는 public/images/card-*.webp.
// 순서: 시안 4개(왼쪽부터) → 추가 4개. 연도는 착공(시작) 연도(DECISIONS R4).
export const CONTINENTS = ['Asia', 'Europe', 'America', 'Oceania'] as const;

export type Continent = (typeof CONTINENTS)[number];

export type Place = {
  id: string;
  name: string;
  country: string;
  continent: Continent;
  year: number;
  description: string;
  image: string;
  imageAlt: string;
};

export const PLACES: readonly Place[] = [
  {
    id: 'pisa',
    name: 'Pisa', // 시안 표기 "Pica"는 오타로 보고 바로잡음(CONTENT.md)
    country: 'Italy',
    continent: 'Europe',
    year: 1173,
    description:
      "The Leaning Tower of Pisa, or simply the Tower of Pisa (torre di Pisa), is the campanile, or freestanding bell tower, of Pisa Cathedral. It is known for its nearly four-degree lean, the result of an unstable foundation. The tower is one of three structures in the Pisa's Cathedral Square (Piazza del Duomo), which includes the cathedral and Pisa Baptistry.",
    image: '/images/card-pisa.webp',
    imageAlt: 'The Leaning Tower of Pisa beside the cathedral under a clear blue sky',
  },
  {
    id: 'sagrada-familia',
    name: 'Sagrada Família',
    country: 'Spain',
    continent: 'Europe',
    year: 1882,
    description:
      'The Basílica i Temple Expiatori de la Sagrada Família, otherwise known as Sagrada Família, is a church under construction in the Eixample district of Barcelona, Catalonia, Spain. It is the largest unfinished Catholic church in the world. Designed by Catalan architect Antoni Gaudí (1852–1926), in 2005 his work on Sagrada Família was added to an existing (1984) UNESCO World Heritage Site, "Works of Antoni Gaudí". On 7 November 2010, Pope Benedict XVI consecrated the church and proclaimed it a minor basilica.',
    image: '/images/card-sagrada-familia.webp',
    imageAlt: 'The spires of the Sagrada Família rising against a blue sky',
  },
  {
    id: 'fallingwater',
    name: 'Fallingwater',
    country: 'US',
    continent: 'America',
    year: 1935,
    description:
      "Fallingwater is a house designed by the architect Frank Lloyd Wright in 1935. Situated in the Mill Run section of Stewart township, in the Laurel Highlands of southwest Pennsylvania, about 70 miles (110 km) southeast of Pittsburgh in the United States, it is built partly over a waterfall on the Bear Run river. The house was designed to serve as a weekend retreat for Liliane and Edgar J. Kaufmann, the owner of Pittsburgh's Kaufmann's Department Store.",
    image: '/images/card-fallingwater.webp',
    imageAlt: 'Fallingwater house with its terraces over a waterfall in a green forest',
  },
  {
    id: 'saint-basils-cathedral',
    name: "Saint Basil's Cathedral",
    country: 'Russia',
    continent: 'Europe', // 모스크바는 우랄산맥 서쪽 유럽 러시아(DECISIONS R4)
    year: 1555,
    description:
      "The Cathedral of Vasily the Blessed (Russian: Собор Василия Блаженного, romanized: Sobor Vasiliya Blazhennogo), known in English as Saint Basil's Cathedral, is an Orthodox church in Red Square of Moscow, and is one of the most popular cultural symbols of Russia.",
    image: '/images/card-saint-basils.webp',
    imageAlt: "The colorful onion domes of Saint Basil's Cathedral in Red Square",
  },
  {
    id: 'taj-mahal',
    name: 'Taj Mahal',
    country: 'India',
    continent: 'Asia',
    year: 1632,
    description:
      'The Taj Mahal is an ivory-white marble mausoleum on the right bank of the river Yamuna in Agra, Uttar Pradesh, India. It was commissioned in 1631 by the fifth Mughal emperor, Shah Jahan, to house the tomb of his late wife, Mumtaz Mahal; it also houses the tomb of Shah Jahan himself. The tomb is the centrepiece of a 17-hectare (42-acre) complex, which includes a mosque and a guest house, and is set in formal gardens bounded on three sides by a crenellated wall.',
    image: '/images/card-taj-mahal.webp',
    imageAlt: 'The white marble Taj Mahal reflected in its long garden pool',
  },
  {
    id: 'forbidden-city',
    name: 'Forbidden City',
    country: 'China',
    continent: 'Asia',
    year: 1406,
    description:
      'The Forbidden City is the imperial palace complex in the center of the Imperial City in Beijing, China. It was the residence of twenty-four Ming and Qing dynasty Emperors and was the center of political power in China from 1420 to 1924. The palace is now administered by the Palace Museum and has been a UNESCO World Heritage Site since 1987. The Forbidden City is one of the most famous palaces in all of Chinese history and is the largest preserved royal palace complex still standing in the world.',
    image: '/images/card-forbidden-city.webp',
    imageAlt: 'A red palace hall of the Forbidden City behind a wide stone courtyard',
  },
  {
    id: 'sydney-opera-house',
    name: 'Sydney Opera House',
    country: 'Australia',
    continent: 'Oceania',
    year: 1959,
    description:
      "The Sydney Opera House is a multi-venue performing arts centre in Sydney, New South Wales, Australia. Located on the foreshore of Sydney Harbour, it is widely regarded as one of the world's most famous and distinctive buildings, and a masterpiece of 20th-century architecture.",
    image: '/images/card-sydney-opera-house.webp',
    imageAlt: 'The white sail-shaped roofs of the Sydney Opera House reflected in the harbour',
  },
  {
    id: 'empire-state-building',
    name: 'Empire State Building',
    country: 'US',
    continent: 'America',
    year: 1930,
    description:
      'The Empire State Building is a 102-story, supertall skyscraper in the Midtown South neighborhood of Manhattan, New York City, United States. The building was designed in the Art Deco style by Shreve, Lamb & Harmon and constructed between 1930 and 1931. Its name is derived from "Empire State", the nickname of New York state.',
    image: '/images/card-empire-state-building.webp',
    imageAlt: 'The Empire State Building towering over the Manhattan skyline',
  },
];
