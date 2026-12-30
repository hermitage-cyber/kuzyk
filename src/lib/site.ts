export const homeMetadata = {
  title: 'Авторские экскурсии по Златоусту и Южному Уралу',
  description: 'Вадим Райников - лучший гид в Вашем путешествии',
  image: '/images/og-home.jpg',
};

export const sections = [
  { id: 'rec1324082831', title: 'Точки притяжения' },
  { id: 'rec1324173321', title: 'Обо мне' },
  { id: 'rec1324280591', title: 'Контакты' },
] as const;

export const maxUrl = 'https://max.ru/u/f9LHodD0cOKf1khSxpck6hiCBrX45cMWXGt98Iko2AMwX9l1epjGHIC22ho';
export const vkUrl = 'https://vk.com/id160391619';
export const emailUrl = 'mailto:war_64@mail.ru';

export interface Photo {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export const places: Photo[] = [
  {
    src: '/images/zlatoust.jpg', alt: 'Златоуст на фоне гор, вид с берега пруда',
    caption: 'Златоуст', width: 1680, height: 1260,
  },
  {
    src: '/images/taganay.jpg', alt: 'Снежные скалы и лес на Таганае',
    caption: 'Зимний Таганай', width: 1680, height: 1120,
  },
  {
    src: '/images/turgoyak.jpg', alt: 'Камни на берегу прозрачного озера Тургояк',
    caption: 'Озеро Тургояк', width: 1600, height: 1199,
  },
  {
    src: '/images/urenga.jpg', alt: 'Вид с хребта Уреньга',
    caption: 'Хребет Уреньга', width: 1680, height: 1120,
  },
];
