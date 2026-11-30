// Снимки объектов сохранены в разрешении источников Telegram.
const media = "media/apartments/";
const photo = (file, alt) => ({ src: media + file, alt, width: 960, height: 1280 });

export const apartmentTour = {
  title: "Квартира в шалфейных тонах",
  video: media + "shalfey/obzor.mp4?v=2",
  poster: media + "shalfey/prihozhaya.webp",
  alt: "Видеообзор квартиры с шалфейными стенами, кухней у окна и гардеробной",
};

export const apartments = [
  {
    slug: "shalfey",
    title: apartmentTour.title,
    tour: apartmentTour,
  },
  {
    slug: "dushevaya",
    title: "Душевая с отделкой под дерево",
    photos: [
      photo("dushevaya/dushevaya.jpg", "Открытая душевая с поддоном под дерево, серой стеной и круглым зеркалом"),
      photo("dushevaya/obshchiy-vid.jpg", "Раковина на подвесной тумбе, круглое зеркало и светлая плитка"),
      photo("dushevaya/postirochnaya.jpg", "Стиральная машина под полотенцесушителем у входа в санузел"),
    ],
  },
  {
    slug: "belaya-vannaya",
    title: "Ванная под белый мрамор",
    photos: [
      photo("belaya-vannaya/obshchiy-vid.jpg", "Белая ванна, раковина с подвесной тумбой и зеркало на стене с серыми прожилками"),
      photo("belaya-vannaya/vanna.jpg", "Ванна у стены из плитки с рисунком под мрамор и настенный душ"),
      photo("belaya-vannaya/tumba.jpg", "Тумба под раковиной, унитаз и люк в облицованной стене"),
    ],
  },
];

// На этих кадрах видны этапы работ. Привязка к конкретной квартире не подтверждена.
export const bathProcess = {
  id: "bath-process",
  title: "Санузлы в работе",
  short: "Санузлы в работе",
  photos: [
    photo("v-rabote/terrazzo-vhod.jpg", "Дверной проём рядом с облицованной стеной с тёмными вкраплениями"),
    photo("v-rabote/terrazzo-stena.jpg", "Светлая стена в крапинку у ниши с выводами для воды"),
    photo("v-rabote/terrazzo-korob.jpg", "Короб с отверстиями для подключения подвесного унитаза"),
    photo("v-rabote/terrazzo-podklyuchenie.jpg", "Подводка воды над облицованным коробом и пол в крапинку"),
    photo("v-rabote/terrazzo-proem.jpg", "Проём из санузла в коридор с черновым полом"),
    photo("v-rabote/terrazzo-nisha.jpg", "Ниша для унитаза со светлым полом в крапинку"),
    photo("v-rabote/poddon-i-stoyak.jpg", "Душевой поддон рядом с открытой нишей стояка"),
    photo("v-rabote/poddon-zhily.jpg", "Поддон с линейным сливом у стены с коричневыми прожилками"),
    photo("v-rabote/polotencesushitel.jpg", "Выводы для сантехники и полотенцесушитель в защитной упаковке"),
    photo("v-rabote/truby.jpg", "Открытые подводки воды над стенкой инсталляции"),
    photo("v-rabote/seryy-poddon.jpg", "Серый душевой поддон с тёмным торцом и линейным сливом"),
    photo("v-rabote/vyvody.jpg", "Выводы воды рядом с облицованным душевым поддоном"),
    photo("v-rabote/vanna.jpg", "Встроенная ванна с тёмным экраном и стеной из серой плитки"),
  ],
};
