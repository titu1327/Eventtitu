document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("all-venues");
  if (!grid) return;

  const params = new URLSearchParams(location.search);
  const locationSelect = document.getElementById("filter-location");
  const categorySelect = document.getElementById("filter-category");

  if (params.get("location")) {
    locationSelect.value = params.get("location");
  }

  if (params.get("category")) {
    const match = params.get("category");
    for (const opt of categorySelect.options) {
      if (
        opt.value.toLowerCase().includes(match.toLowerCase()) ||
        match.toLowerCase().includes(opt.value.toLowerCase())
      ) {
        categorySelect.value = opt.value;
      }
    }
  }

  const render = () => {
    let data = [...window.EventoraData.venues];

    if (locationSelect.value) {
      data = data.filter((v) => v.area === locationSelect.value);
    }
    if (categorySelect.value) {
      data = data.filter((v) => v.category === categorySelect.value);
    }

    const guests = Number(document.getElementById("filter-guests").value);
    if (guests) {
      data = data.filter((v) => Number(v.capacity) >= guests);
    }

    const price = Number(document.getElementById("filter-price").value);
    if (price) {
      data = data.filter((v) => Number(v.price.replaceAll(",", "")) <= price);
    }

    const rating = Number(document.getElementById("filter-rating").value);
    if (rating) {
      data = data.filter((v) => Number(v.rating) >= rating);
    }

    document.getElementById("venue-result-heading").textContent =
      `${data.length} venue${data.length === 1 ? "" : "s"} found`;

    grid.innerHTML = data.length
      ? data
          .map(
            (v) => `
      <article class="venue-card">
        <div class="venue-image" style="background-image:url('${v.image}')">
          <span class="venue-badge">${v.category}</span>
          <button class="favorite-button" type="button"><i data-lucide="heart"></i></button>
        </div>
        <div class="venue-body">
          <div class="venue-title-row">
            <h3>${v.name}</h3>
            <span class="rating"><i data-lucide="star"></i>${v.rating}</span>
          </div>
          <div class="venue-location"><i data-lucide="map-pin"></i>${v.area}, Dhaka</div>
          <div class="venue-meta">
            <div><span>Starting from</span><strong>৳${v.price}</strong></div>
            <div><span>Capacity</span><strong>${v.capacity} guests</strong></div>
          </div>
          <a class="button button-primary" style="width:100%;margin-top:14px" href="venue-details.html?name=${encodeURIComponent(v.name)}">View details</a>
        </div>
      </article>`
          )
          .join("")
      : `
      <div class="empty-state" style="grid-column:1/-1">
        <div>
          <i data-lucide="search-x"></i>
          <h3>No venues match your filters</h3>
          <p>Try widening your location, price or guest count.</p>
        </div>
      </div>`;

    if (window.lucide) lucide.createIcons();
  };

  document.getElementById("venue-filters").addEventListener("submit", (e) => {
    e.preventDefault();
    render();
  });

  document.getElementById("map-toggle").addEventListener("click", () => {
    alert("Interactive Google Maps can be enabled by adding a restricted Google Maps JavaScript API key.");
  });

  render();
});

import("./firebase/favorites.js").catch((error) => {
  console.error("Eventora favorites could not load:", error);
});
