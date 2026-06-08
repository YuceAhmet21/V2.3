const cards = {
  karadeniz: {
    title: "Karadeniz İklimi",
    photo: "🌧🌲⛰",
    features: [
      "Yıl boyunca bol yağış görülür.",
      "Yağışlar her mevsime dağılmıştır.",
      "Yazlar serin ve nemli, kışlar ılık geçer.",
      "Bitki örtüsü gür ormanlardır.",
      "Çay, fındık, mısır gibi ürünler yetiştirilir."
    ],
    places: "Karadeniz kıyı şeridi boyunca görülür."
  },
  akdeniz: {
    title: "Akdeniz İklimi",
    photo: "☀️🌊🍊",
    features: [
      "Yazlar sıcak ve kurak geçer.",
      "Kışlar ılık ve yağışlıdır.",
      "Bitki örtüsü makidir.",
      "Turunçgiller, zeytin ve pamuk yetişir."
    ],
    places: "Akdeniz kıyıları ve Ege kıyılarının önemli bölümünde görülür."
  },
  karasal: {
    title: "Karasal İklim",
    photo: "🌾❄️☀️",
    features: [
      "Yazlar sıcak ve kurak, kışlar soğuk ve kar yağışlıdır.",
      "Yıllık sıcaklık farkı fazladır.",
      "Bitki örtüsü bozkırdır.",
      "Tahıl tarımı yaygındır."
    ],
    places: "İç Anadolu, Güneydoğu Anadolu ve iç kesimlerde görülür."
  },
  dogu: {
    title: "Doğu Anadolu Karasal İklimi",
    photo: "🏔❄️🌾",
    features: [
      "Kışlar çok uzun, sert ve kar yağışlıdır.",
      "Yazlar kısa ve serindir.",
      "Yükselti etkisi belirgindir.",
      "Büyükbaş hayvancılık önemlidir."
    ],
    places: "Doğu Anadolu Bölgesi'nin yüksek kesimlerinde görülür."
  }
};

const cityHints = {
  "Rize": "Karadeniz iklimi, çay tarımı ve bol yağış ile ayırt edilir.",
  "Trabzon": "Karadeniz kıyısında; yağış, orman ve kıyı yerleşmeleriyle ilişkilidir.",
  "Artvin": "Doğu Karadeniz’de yer alır; dağlık yapı, yağış ve ormanlar önemlidir.",
  "Antalya": "Akdeniz iklimi, turunçgil, seracılık ve turizm ile ilişkilendirilir.",
  "Adana": "Akdeniz iklimi etkisi belirgindir; tarım ve sanayi açısından önemlidir.",
  "Ankara": "İç Anadolu’da yer alır; karasal iklim, bozkır ve başkent bilgisiyle öne çıkar.",
  "Konya": "Karasal iklim, tahıl tarımı ve geniş ovalarla KPSS’de sık geçer.",
  "Erzurum": "Yükselti ve sert karasal iklim özellikleriyle bilinir.",
  "İstanbul": "Marmara’da nüfus, ulaşım, sanayi ve boğaz konularında önemlidir.",
  "İzmir": "Ege kıyısında; liman, sanayi, zeytin ve Akdeniz iklimiyle öne çıkar."
};

let map;
let turkeyLayer;
let selectedLayer = null;
let cityLabels = [];

function loadCard(key) {
  const card = cards[key];
  document.getElementById("cardTitle").textContent = card.title;
  document.getElementById("cardPhoto").textContent = card.photo;
  document.getElementById("places").textContent = card.places;

  const features = document.getElementById("features");
  features.innerHTML = "";
  card.features.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    features.appendChild(li);
  });
}

function loadCity(cityName) {
  document.getElementById("cardTitle").textContent = cityName;
  document.getElementById("cardPhoto").textContent = "📍🗺️🇹🇷";
  document.getElementById("places").textContent = `${cityName} ili haritada seçili.`;

  const features = document.getElementById("features");
  features.innerHTML = "";

  const items = [
    cityHints[cityName] || `${cityName} ili seçildi. İklim, tarım ve nüfus bilgilerini sonraki sürümde il bazlı açacağız.`,
    "Bu harita yalnızca Türkiye illerini gösterir; dünya haritası tabanı yoktur.",
    "Sonraki adımda iller iklim veya tarım katmanına göre şeffaf renklendirilecek."
  ];

  items.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    features.appendChild(li);
  });
}

function provinceName(feature) {
  const p = feature.properties || {};
  return p.name || p.NAME_1 || p.Name || p.il_adi || p.province || p.city || "İl";
}

function baseStyle() {
  return {
    color: "#5e6874",
    weight: 1,
    opacity: 1,
    fillColor: "#eeeeee",
    fillOpacity: 0.95
  };
}

function hoverStyle() {
  return {
    color: "#1f8cff",
    weight: 2,
    opacity: 1,
    fillColor: "#dfefff",
    fillOpacity: 1
  };
}

function selectedStyle() {
  return {
    color: "#35d07f",
    weight: 3,
    opacity: 1,
    fillColor: "#7fd6a4",
    fillOpacity: 0.86
  };
}

function addLabels() {
  cityLabels.forEach(label => map.removeLayer(label));
  cityLabels = [];

  turkeyLayer.eachLayer(layer => {
    const name = provinceName(layer.feature);
    const center = layer.getBounds().getCenter();
    const small = ["Yalova", "Kilis", "Düzce", "Bartın", "Iğdır", "Osmaniye", "Karabük", "Bayburt", "Ardahan"].includes(name);

    const label = L.marker(center, {
      interactive: false,
      icon: L.divIcon({
        className: small ? "city-label city-label-small" : "city-label",
        html: name,
        iconSize: [72, 16],
        iconAnchor: [36, 8]
      })
    }).addTo(map);

    cityLabels.push(label);
  });
}

function onEachProvince(feature, layer) {
  const name = provinceName(feature);

  layer.bindTooltip(name, {
    sticky: true,
    direction: "top",
    className: "province-tooltip"
  });

  layer.on({
    mouseover: () => {
      if (layer !== selectedLayer) layer.setStyle(hoverStyle());
    },
    mouseout: () => {
      if (layer !== selectedLayer) layer.setStyle(baseStyle());
    },
    click: () => {
      if (selectedLayer) selectedLayer.setStyle(baseStyle());
      selectedLayer = layer;
      layer.setStyle(selectedStyle());
      layer.bringToFront();
      loadCity(name);
    }
  });
}

function initTurkeyMap() {
  map = L.map("map", {
    zoomControl: false,
    attributionControl: false,
    dragging: true,
    scrollWheelZoom: true,
    doubleClickZoom: true,
    boxZoom: false,
    keyboard: false,
    minZoom: 5,
    maxZoom: 8,
    maxBoundsViscosity: 1.0
  });

  const turkeyBounds = L.latLngBounds([35.5, 25.0], [42.4, 45.3]);
  map.fitBounds(turkeyBounds, { padding: [8, 8] });
  map.setMaxBounds(turkeyBounds.pad(0.15));

  const geoJsonUrl = "https://cdn.jsdelivr.net/gh/alpers/Turkey-Maps-GeoJSON@master/tr-cities.json";

  fetch(geoJsonUrl)
    .then(response => {
      if (!response.ok) throw new Error("Harita verisi alınamadı.");
      return response.json();
    })
    .then(data => {
      turkeyLayer = L.geoJSON(data, {
        style: baseStyle,
        onEachFeature: onEachProvince
      }).addTo(map);

      map.fitBounds(turkeyLayer.getBounds(), { padding: [28, 28] });
      addLabels();
    })
    .catch(() => {
      document.querySelector(".hint").textContent = "Türkiye il haritası yüklenemedi. İnternet bağlantısı veya GeoJSON kaynağı engellenmiş olabilir.";
    });

  document.getElementById("zoomInBtn").addEventListener("click", () => map.zoomIn());
  document.getElementById("zoomOutBtn").addEventListener("click", () => map.zoomOut());
  document.getElementById("resetMapBtn").addEventListener("click", () => {
    if (turkeyLayer) map.fitBounds(turkeyLayer.getBounds(), { padding: [28, 28] });
  });
}

document.querySelectorAll(".nav[data-topic]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    document.getElementById("topicSelect").value = button.dataset.topic;
  });
});

document.getElementById("topicSelect").addEventListener("change", (event) => {
  const topic = event.target.value;
  document.querySelectorAll(".nav").forEach(b => {
    b.classList.toggle("active", b.dataset.topic === topic);
  });
});

document.getElementById("quizBtn").addEventListener("click", () => {
  alert("Soru aklımızda duruyor ortak. Bunu sonra ekleyeceğiz.");
});

document.querySelectorAll(".bottomCards button").forEach(button => {
  button.addEventListener("click", () => {
    alert("Bu alt başlığı sonraki adımda Türkiye il haritası üzerinde şeffaf katman olarak açacağız.");
  });
});

loadCard("karadeniz");
initTurkeyMap();
