const API_KEY = '2Mvur2dYVfDGJJm4vQv6cQGNMn7cwDwb';
const BASE_URL = 'https://app.ticketmaster.com/discovery/v2/events.json';

let allEvents = [];
let currentPage = 1;
const perPage = 20;
let currentCountry = 'US';

const COUNTRIES = {
    US: 'United States',
    UA: 'Ukraine',
    IL: 'Israel',
    FR: 'France',
    DE: 'Germany',
    GB: 'United Kingdom',
    ES: 'Spain',
    IT: 'Italy',
    PL: 'Poland',
    NL: 'Netherlands',
    BE: 'Belgium',
    SE: 'Sweden',
    NO: 'Norway',
    FI: 'Finland',
    DK: 'Denmark',
    PT: 'Portugal',
    AT: 'Austria',
    CH: 'Switzerland',
    IE: 'Ireland',
    CZ: 'Czech Republic',
    SK: 'Slovakia',
    RO: 'Romania',
    BG: 'Bulgaria',
    HR: 'Croatia',
    HU: 'Hungary',
    RS: 'Serbia',
    TR: 'Turkey',
    JP: 'Japan',
    KR: 'South Korea',
    AU: 'Australia',
    NZ: 'New Zealand',
    MX: 'Mexico',
    BR: 'Brazil',
    CA: 'Canada',
    SG: 'Singapore',
};

document.addEventListener('DOMContentLoaded', () => {
    const eventsGrid = document.getElementById('events-grid');
    const paginationContainer = document.querySelector('.pagination');
    const searchForm = document.querySelector('.search-form');
    const searchInput = document.querySelector('.search-input');
    const countrySelect = document.querySelector('.country_select');

    if (countrySelect) {
        for (const [code, name] of Object.entries(COUNTRIES)) {
            const opt = document.createElement('option');
            opt.value = code;
            opt.textContent = name;
            countrySelect.appendChild(opt);
        }
    }

    if (!eventsGrid || !paginationContainer) return;

    async function fetchEvents() {
        try {
            const keyword = (searchInput?.value || '').trim();

            const params = new URLSearchParams({
                apikey: API_KEY,
                countryCode: currentCountry,
                size: '200',
            });

            if (keyword) params.append('keyword', keyword);

            const res = await fetch(`${BASE_URL}?${params.toString()}`);
            const data = await res.json();

            const apiEvents = data._embedded?.events || [];

            allEvents = apiEvents.map(normalizeEvent);
            currentPage = 1;
            renderEventsPage();
            renderPagination();
        } catch (err) {
            console.error('Fetch error:', err);
            eventsGrid.innerHTML = '<p style="color:white;">Error loading events 😢</p>';
            paginationContainer.innerHTML = '';
        }
    }

    function normalizeEvent(ev) {
        const venue = ev._embedded?.venues?.[0] || {};
        const image =
            (ev.images || []).find(img => img.ratio === '3_2') ||
            (ev.images || [])[0] ||
            {};

        let prices = [];

        if (ev.priceRanges && ev.priceRanges.length > 0) {
            prices = ev.priceRanges.map(p => ({
                label: `${p.min} – ${p.max} ${p.currency}`,
                url: ev.url,
            }));
        }

        if (prices.length === 0 && ev._embedded?.offers) {
            prices = ev._embedded.offers
                .filter(o => o.price)
                .map(o => ({
                    label: `${o.price} ${o.currency || ''}`.trim(),
                    url: o.url || ev.url,
                }));
        }

        if (prices.length === 0) {
            prices = [
                {
                    label: 'No price info',
                    url: ev.url,
                },
            ];
        }

        return {
            id: ev.id,
            name: ev.name || 'No title',
            imageUrl: image.url || 'images/placeholder.jpg',
            date: ev.dates?.start?.localDate || '',
            time: ev.dates?.start?.localTime || '',
            venueName: venue.name || '',
            venueCity: venue.city?.name || '',
            info: ev.info || ev.pleaseNote || '',
            url: ev.url,
            author:
                ev._embedded?.attractions?.[0]?.name ||
                ev.promoter?.name ||
                '',
            prices,
        };
    }

    function renderEventsPage() {
        const start = (currentPage - 1) * perPage;
        const slice = allEvents.slice(start, start + perPage);
        renderEvents(slice);
    }

    function renderEvents(events) {
        eventsGrid.innerHTML = '';

        if (!events.length) {
            eventsGrid.innerHTML = '<p style="color:white;">No events found 🥺</p>';
            return;
        }

        events.forEach((ev, index) => {
            const li = document.createElement('li');
            li.className = 'event-card fade-item';
            li.style.animationDelay = `${index * 0.05}s`;

            li.innerHTML = `
            <div class="event-image-wrap">
                <img class="event-image" src="${ev.imageUrl}" alt="${ev.name}">
            </div>
            <div class="event-info">
                <h3 class="event-title">${ev.name}</h3>
                <p class="event-date">${ev.date}</p>
                <p class="event-location">
                    <img src="images/pin.svg" alt="📍">
                    <span>${ev.venueName}, ${ev.venueCity}</span>
                </p>
            </div>
        `;

            li.addEventListener('click', async () => {
                let full = null;

                try {
                    full = await fetchFullEvent(ev.id);
                } catch (e) {
                    console.error("Error loading full event", e);
                }

                let prices = [...ev.prices];
                const fullPrices = [];

                if (full) {
                    if (full.priceRanges) {
                        full.priceRanges.forEach(p => {
                            fullPrices.push({
                                label: `${p.min ?? ""}${p.max ? " – " + p.max : ""} ${p.currency || ""}`,
                                url: full.url || ev.url
                            });
                        });
                    }

                    if (full._embedded?.offers) {
                        full._embedded.offers
                            .filter(o => o.price)
                            .forEach(o => {
                                fullPrices.push({
                                    label: `${o.price} ${o.currency || ""}`.trim(),
                                    url: o.url || full.url || ev.url
                                });
                            });
                    }
                }

                if (fullPrices.length > 0) prices = fullPrices;

                if (prices.length === 0) {
                    prices = [{ label: "No price information", url: ev.url }];
                }

                const description =
                    full?.info ||
                    full?.pleaseNote ||
                    ev.info ||
                    "No additional information";

                window.openEventModal({
                    image: ev.imageUrl,
                    logo: ev.imageUrl,
                    description,
                    date: full?.dates?.start?.localDate || ev.date,
                    time: full?.dates?.start?.localTime || ev.time,
                    cityCountry: full?._embedded?.venues?.[0]?.city?.name || ev.venueCity,
                    venue: full?._embedded?.venues?.[0]?.name || ev.venueName,
                    author: ev.author,
                    prices
                });
            });

            eventsGrid.appendChild(li);
        });
    }



    function renderPagination() {
        paginationContainer.innerHTML = '';

        const totalPages = Math.min(10, Math.ceil(allEvents.length / perPage));

        if (totalPages <= 1) return;

        for (let p = 1; p <= totalPages; p++) {
            const btn = document.createElement('button');
            btn.className = 'page-btn' + (p === currentPage ? ' active' : '');
            btn.textContent = p;

            btn.addEventListener('click', () => {
                currentPage = p;
                renderEventsPage();
                renderPagination();
                eventsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });

            paginationContainer.appendChild(btn);
        }
    }

    if (searchForm) {
        searchForm.addEventListener('submit', e => {
            e.preventDefault();
            fetchEvents();
        });
    }

    if (countrySelect) {
        countrySelect.addEventListener('change', () => {
            currentCountry = countrySelect.value || 'US';
            fetchEvents();
        });
    }

    if (searchInput) {
        let typingTimer;
        searchInput.addEventListener('input', () => {
            clearTimeout(typingTimer);
            typingTimer = setTimeout(() => {
                currentPage = 1;
                fetchEvents();
            }, 300);
        });
    }

    fetchEvents();
});
