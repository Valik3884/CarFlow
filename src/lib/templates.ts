/** Szablony etapów naprawy (stawki akordowe w PLN) i typowe wartości zlecenia netto */
export const TEMPLATES: { name: string; orderValue: number; partsCost: number; checkpoints: { title: string; price: number }[] }[] = [
  {
    name: 'Naprawa błotnika',
    orderValue: 3200,
    partsCost: 650,
    checkpoints: [
      { title: 'Demontaż', price: 120 },
      { title: 'Prostowanie blachy', price: 350 },
      { title: 'Szpachlowanie', price: 200 },
      { title: 'Lakierowanie', price: 450 },
      { title: 'Montaż', price: 150 },
    ],
  },
  {
    name: 'Naprawa drzwi',
    orderValue: 3900,
    partsCost: 780,
    checkpoints: [
      { title: 'Demontaż tapicerki i klamek', price: 150 },
      { title: 'Prostowanie blachy', price: 420 },
      { title: 'Szpachlowanie i szlif', price: 240 },
      { title: 'Lakierowanie', price: 520 },
      { title: 'Montaż i regulacja', price: 180 },
    ],
  },
  {
    name: 'Zderzak (plastik)',
    orderValue: 2100,
    partsCost: 420,
    checkpoints: [
      { title: 'Demontaż zderzaka', price: 90 },
      { title: 'Spawanie plastiku', price: 220 },
      { title: 'Podkład i szlif', price: 160 },
      { title: 'Lakierowanie', price: 380 },
      { title: 'Montaż', price: 90 },
    ],
  },
  {
    name: 'Maska po kolizji',
    orderValue: 4300,
    partsCost: 900,
    checkpoints: [
      { title: 'Demontaż maski', price: 100 },
      { title: 'Prostowanie i wyciąganie', price: 480 },
      { title: 'Szpachlowanie', price: 220 },
      { title: 'Lakierowanie', price: 550 },
      { title: 'Montaż i spasowanie', price: 160 },
    ],
  },
  {
    name: 'Polerowanie i detailing',
    orderValue: 1400,
    partsCost: 180,
    checkpoints: [
      { title: 'Mycie i glinkowanie', price: 120 },
      { title: 'Polerowanie 2-etapowe', price: 380 },
      { title: 'Zabezpieczenie woskiem', price: 140 },
    ],
  },
];

export const INSURERS = ['PZU', 'Warta', 'Ergo Hestia', 'Allianz', 'Generali', 'Uniqa', 'Link4', 'Compensa'];
