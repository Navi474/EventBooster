(function () {
    const modal = document.getElementById('modal');
    const closeBtn = document.getElementById('close_btn');

    function qs(sel) {
        return modal.querySelector(sel);
    }
    async function fetchFullEvent(id) {
        const res = await fetch(`https://app.ticketmaster.com/discovery/v2/events/${id}.json?apikey=2Mvur2dYVfDGJJm4vQv6cQGNMn7cwDwb`);
        const data = await res.json();
        return data;
    }
    window.fetchFullEvent = fetchFullEvent;

    function setText(el, val) {
        if (el) el.textContent = val || '';
    }

    function fillPrices(prices) {
        const list = qs('.m-prices');
        if (!list) return;

        list.innerHTML = '';

        (prices || []).forEach(p => {
            const li = document.createElement('li');

            const label = document.createElement('p');
            label.textContent = p.label;

            const btn = document.createElement('button');
            btn.textContent = 'BUY TICKETS';
            btn.addEventListener('click', () => {
                window.open(p.url, '_blank', 'noopener');
            });

            li.append(label, btn);
            list.appendChild(li);
        });
    }

    function fillModal(data) {
        const poster = qs('.modal-main-image');
        const logo = qs('.modal-logo');

        if (poster) poster.src = data.image || '';
        if (logo) logo.src = data.logo || data.image || '';

        setText(qs('.m-info'), data.description);
        setText(qs('.m-when-date'), data.date);
        setText(qs('.m-when-time'), data.time);
        setText(qs('.m-where-city'), data.cityCountry);
        setText(qs('.m-where-venue'), data.venue);
        setText(qs('.m-who'), data.author);

        fillPrices(data.prices);
    }

    function open(data) {
        fillModal(data);
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    function close() {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    window.openEventModal = open;

    closeBtn.addEventListener('click', close);

    modal.addEventListener('click', e => {
        if (e.target === modal) close();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') close();
    });
})();
