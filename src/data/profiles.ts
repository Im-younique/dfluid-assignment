export type Profile = {
  id: string;
  name: string;
  body: string;
  image: string;
};

export const PROFILES: readonly Profile[] = [
  {
    id: 'sed-ut-perspiciatis',
    name: 'Sed ut perspiciatis',
    body: 'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem.',
    image: '/images/profile-1.webp',
  },
  {
    id: 'lorem-ipsum-dolor',
    name: 'Lorem ipsum dolor',
    body: 'Amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis.',
    image: '/images/profile-2.webp',
  },
  {
    id: 'nemo-enim-ipsam',
    name: 'Nemo enim ipsam',
    body: 'Consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor.',
    image: '/images/profile-3.webp',
  },
];
