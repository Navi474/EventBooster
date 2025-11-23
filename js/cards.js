// const PAGE_SIZE = 20;
// const TOTAL_PAGES = 10;
//
// const UKRAINE_EVENTS = [
//     {
//         id: 'eurovision',
//         title: 'Eurovision 2021 finals!',
//         date: '2021-05-13',
//         time: '20:00',
//         venue: 'Palace of Ukraine',
//         cityCountry: 'Kyiv, Ukraine',
//         image: 'images/eurovision.png',
//         description:
//             'Гранд-фінал пісенного конкурсу Євробачення. Шоу масштабу Європи з живими виступами та неймовірною сценографією.',
//         prices: [
//             { label: 'Standart 300-500 UAH', url: '#' },
//             { label: 'VIP 1000-1500 UAH', url: '#' }
//         ],
//         author: 'EBU'
//     },
//     {
//         id: 'atlas-weekend',
//         title: 'Atlas Weekend',
//         date: '2021-06-09',
//         time: '20:00',
//         venue: 'VDNH',
//         cityCountry: 'Kyiv, Ukraine',
//         image: 'images/atlas-weekend.png',
//         description:
//             'Найбільший музичний фестиваль України: десятки сцен, сотні артистів і абсолютно особлива атмосфера літа.',
//         prices: [
//             { label: 'Standart 300-500 UAH', url: '#' },
//             { label: 'VIP 1000-1500 UAH', url: '#' }
//         ],
//         author: 'Atlas'
//     },
//     {
//         id: 'lp',
//         title: 'LP',
//         date: '2021-07-27',
//         time: '20:00',
//         venue: 'Palace of Ukraine',
//         cityCountry: 'Kyiv, Ukraine',
//         image: 'images/lp.png',
//         description:
//             'Лаура Перголіцці (LP) з великим сольним концертом: впізнаваний голос, свист, гітара та хіти, що збирають арени.',
//         prices: [
//             { label: 'Standart 300-500 UAH', url: '#' },
//             { label: 'VIP 1000-1500 UAH', url: '#' }
//         ],
//         author: 'LP'
//     },
//     {
//         id: 'monatik',
//         title: 'MONATIK',
//         date: '2021-07-17',
//         time: '20:00',
//         venue: 'VDNH',
//         cityCountry: 'Kyiv, Ukraine',
//         image: 'images/monatik.png',
//         description:
//             'Масштабне танцювальне шоу MONATIK: драйв, постановки, живий бенд і атмосфера великого свята.',
//         prices: [
//             { label: 'Standart 300-500 UAH', url: '#' },
//             { label: 'VIP 1000-1500 UAH', url: '#' }
//         ],
//         author: 'MONATIK'
//     }
// ];
//
// function mulberry32(seed) {
//     let t = seed >>> 0;
//     return function () {
//         t += 0x6D2B79F5;
//         let r = Math.imul(t ^ (t >>> 15), 1 | t);
//         r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
//         return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
//     };
// }
//
// function shuffleWithSeed(arr, seed) {
//     const rnd = mulberry32(seed);
//     const a = arr.slice();
//     for (let i = a.length - 1; i > 0; i--) {
//         const j = Math.floor(rnd() * (i + 1));
//         [a[i], a[j]] = [a[j], a[i]];
//     }
//     return a;
// }
//
// let currentPage = 1;
// const grid = document.getElementById('events-grid');
// const paginationContainer = document.querySelector('.pagination');
//
// function getPageItemsUA(page) {
//     const base = shuffleWithSeed(UKRAINE_EVENTS, page);
//     const result = [];
//     while (result.length < PAGE_SIZE) {
//         result.push(...base);
//     }
//     return result.slice(0, PAGE_SIZE);
// }
//
// function renderCards(items) {
//     const pin = 'images/pin.svg';
//     grid.innerHTML = items
//         .map(
//             (ev) => `
// <li class="event-card" data-id="${ev.id}">
//   <img src="${ev.image}" alt="${escapeHtml(ev.title)}" class="event-image">
//   <div class="event-info">
//     <h3 class="event-title">${escapeHtml(ev.title)}</h3>
//     <p class="event-date">${ev.date}</p>
//     <p class="event-location">
//       <img src="${pin}" alt="📍">${escapeHtml(ev.venue)}
//     </p>
//   </div>
// </li>`
//         )
//         .join('');
// }
//
// function escapeHtml(str) {
//     return String(str)
//         .replaceAll('&', '&amp;')
//         .replaceAll('<', '&lt;')
//         .replaceAll('>', '&gt;')
//         .replaceAll('"', '&quot;')
//         .replaceAll("'", '&#039;');
// }
//
// function buildPagination() {
//     if (!paginationContainer) return;
//     paginationContainer.innerHTML = Array.from({ length: TOTAL_PAGES }, (_, i) => {
//         const n = i + 1;
//         return `<button class="page-btn${n === currentPage ? ' active' : ''}" data-page="${n}">${n}</button>`;
//     }).join('');
//     paginationContainer.addEventListener('click', onPageClick);
// }
//
// function onPageClick(e) {
//     const btn = e.target.closest('.page-btn');
//     if (!btn) return;
//     const n = Number(btn.dataset.page);
//     if (n === currentPage) return;
//     currentPage = n;
//     updatePage();
// }
//
// function attachCardClicks() {
//     grid.addEventListener('click', (e) => {
//         const card = e.target.closest('.event-card');
//         if (!card) return;
//         const id = card.dataset.id;
//         const ev = UKRAINE_EVENTS.find((x) => x.id === id);
//         if (!ev) return;
//         openEventModal(ev);
//     });
// }
//
// function updatePage() {
//     const items = getPageItemsUA(currentPage);
//     renderCards(items);
//     if (paginationContainer) {
//         [...paginationContainer.querySelectorAll('.page-btn')].forEach((b) =>
//             b.classList.toggle('active', Number(b.dataset.page) === currentPage)
//         );
//     }
// }
//
// function init() {
//     buildPagination();
//     updatePage();
//     attachCardClicks();
// }
//
// document.addEventListener('DOMContentLoaded', init);
//
// window.__UA_EVENTS__ = UKRAINE_EVENTS;
