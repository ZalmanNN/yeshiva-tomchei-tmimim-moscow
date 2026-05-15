const body = document.body;
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelectorAll(".site-nav a");
const contactForm = document.querySelector(".contact-form");
const calendarStatus = document.querySelector("[data-calendar-status]");
const revealSections = document.querySelectorAll(".reveal");

const MOSCOW = {
  latitude: 55.7558,
  longitude: 37.6173,
  tzid: "Europe/Moscow",
};

const parshaRu = {
  Bereshit: "Берешит",
  Noach: "Ноах",
  "Lech-Lecha": "Лех-Леха",
  Vayera: "Ваера",
  "Chayei Sara": "Хаей Сара",
  Toldot: "Толдот",
  Vayetzei: "Вайеце",
  Vayishlach: "Вайишлах",
  Vayeshev: "Вайешев",
  Miketz: "Микец",
  Vayigash: "Ваигаш",
  Vayechi: "Вайехи",
  Shemot: "Шмот",
  Vaera: "Ваэра",
  Bo: "Бо",
  Beshalach: "Бешалах",
  Yitro: "Итро",
  Mishpatim: "Мишпотим",
  Terumah: "Трума",
  Tetzaveh: "Тецаве",
  "Ki Tisa": "Ки Тиса",
  Vayakhel: "Ваякель",
  Pekudei: "Пкудей",
  Vayikra: "Ваикра",
  Tzav: "Цав",
  Shmini: "Шмини",
  Tazria: "Тазриа",
  Metzora: "Мецора",
  "Achrei Mot": "Ахарей Мот",
  Kedoshim: "Кдошим",
  Emor: "Эмор",
  Behar: "Беар",
  Bechukotai: "Бехукотай",
  Bamidbar: "Бемидбар",
  Nasso: "Насо",
  "Beha'alotcha": "Беаалотха",
  "Sh'lach": "Шлах",
  Korach: "Корах",
  Chukat: "Хукат",
  Balak: "Балак",
  Pinchas: "Пинхас",
  Matot: "Матот",
  Masei: "Масей",
  Devarim: "Дварим",
  Vaetchanan: "Ваэтханан",
  Eikev: "Экев",
  "Re'eh": "Реэ",
  Shoftim: "Шофтим",
  "Ki Teitzei": "Ки Теце",
  "Ki Tavo": "Ки Таво",
  Nitzavim: "Ницавим",
  Vayeilech: "Вайелех",
  "Ha'Azinu": "Аазину",
  "Vezot Haberakhah": "Везот а-Браха",
};

const hebrewMonthsRu = {
  Nisan: "нисана",
  Iyyar: "ияра",
  Sivan: "сивана",
  Tamuz: "тамуза",
  Tammuz: "тамуза",
  Av: "ава",
  Elul: "элула",
  Tishrei: "тишрея",
  Cheshvan: "хешвана",
  "Cheshvan (MarCheshvan)": "хешвана",
  Kislev: "кислева",
  Tevet: "тевета",
  Shvat: "швата",
  Shevat: "швата",
  Adar: "адара",
  "Adar I": "адара I",
  "Adar II": "адара II",
};

navToggle?.addEventListener("click", () => {
  const isOpen = body.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    body.classList.remove("nav-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

if (revealSections.length) {
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -12% 0px",
        threshold: 0.12,
      }
    );

    revealSections.forEach((section) => revealObserver.observe(section));
  } else {
    revealSections.forEach((section) => section.classList.add("is-visible"));
  }
}

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = contactForm.querySelector("button");
  const originalText = button.textContent;

  button.textContent = "Заявка подготовлена";
  button.disabled = true;

  window.setTimeout(() => {
    button.textContent = originalText;
    button.disabled = false;
  }, 2400);
});

function formatDate(date, options) {
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone: MOSCOW.tzid,
    ...options,
  }).format(date);
}

function formatTime(date) {
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone: MOSCOW.tzid,
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element) {
    element.textContent = value;
  }
}

function getMoscowDateParts(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: MOSCOW.tzid,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

function russianParsha(title) {
  const english = title.replace("Parashat ", "");
  return english
    .split("-")
    .map((part) => parshaRu[part] || part)
    .join(" - ");
}

function russianHebrewDate(dateData) {
  const day = Number(dateData.hd);
  const month = hebrewMonthsRu[dateData.hm] || dateData.hm;
  return `${day} ${month} ${dateData.hy}`;
}

async function loadJewishCalendar() {
  const now = new Date();
  const dateParts = getMoscowDateParts(now);
  const civilDate = `${dateParts.year}-${dateParts.month}-${dateParts.day}`;

  const zmanimUrl = new URL("https://www.hebcal.com/zmanim");
  zmanimUrl.search = new URLSearchParams({
    cfg: "json",
    latitude: String(MOSCOW.latitude),
    longitude: String(MOSCOW.longitude),
    tzid: MOSCOW.tzid,
    date: civilDate,
  });

  const converterUrl = new URL("https://www.hebcal.com/converter");

  const shabbatUrl = new URL("https://www.hebcal.com/shabbat");
  shabbatUrl.search = new URLSearchParams({
    cfg: "json",
    latitude: String(MOSCOW.latitude),
    longitude: String(MOSCOW.longitude),
    tzid: MOSCOW.tzid,
    m: "50",
  });

  try {
    const [zmanimResponse, shabbatResponse] = await Promise.all([
      fetch(zmanimUrl),
      fetch(shabbatUrl),
    ]);

    if (!zmanimResponse.ok || !shabbatResponse.ok) {
      throw new Error("Calendar request failed");
    }

    const [zmanimData, shabbatData] = await Promise.all([
      zmanimResponse.json(),
      shabbatResponse.json(),
    ]);

    const sunset = new Date(zmanimData.times.sunset);
    const converterParams = new URLSearchParams({
      cfg: "json",
      date: civilDate,
      g2h: "1",
      strict: "1",
    });

    if (now >= sunset) {
      converterParams.set("gs", "on");
    }

    converterUrl.search = converterParams;

    const dateResponse = await fetch(converterUrl);

    if (!dateResponse.ok) {
      throw new Error("Date request failed");
    }

    const dateData = await dateResponse.json();
    const candles = shabbatData.items.find((item) => item.category === "candles");
    const parsha = shabbatData.items.find((item) => item.category === "parashat");
    const candleDate = candles ? new Date(candles.date) : null;

    setText("[data-hebrew-date-ru]", russianHebrewDate(dateData));
    setText("[data-hebrew-date]", dateData.hebrew || `${dateData.hd} ${dateData.hm} ${dateData.hy}`);
    setText(
      "[data-gregorian-date]",
      formatDate(now, { day: "numeric", month: "long", year: "numeric" })
    );

    if (candleDate) {
      setText("[data-candle-time]", formatTime(candleDate));
      setText(
        "[data-candle-date]",
        `${formatDate(candleDate, { weekday: "long", day: "numeric", month: "long" })}, Москва`
      );
    } else {
      setText("[data-candle-time]", "Уточняется");
      setText("[data-candle-date]", "В ближайшем диапазоне время не найдено");
    }

    if (parsha) {
      setText("[data-parsha]", russianParsha(parsha.title));
      setText("[data-parsha-hebrew]", parsha.hebrew || parsha.title);
    } else {
      setText("[data-parsha]", "Уточняется");
      setText("[data-parsha-hebrew]", "Данные недельной главы не найдены");
    }

    if (calendarStatus) {
      calendarStatus.textContent = `Обновлено ${formatDate(now, {
        day: "numeric",
        month: "long",
      })} в ${formatTime(now)}. Время свечей приблизительное.`;
    }
  } catch (error) {
    setText("[data-hebrew-date]", "Не удалось загрузить");
    setText("[data-hebrew-date-ru]", "Дата недоступна");
    setText("[data-candle-time]", "Проверьте связь");
    setText("[data-parsha]", "Данные недоступны");

    if (calendarStatus) {
      calendarStatus.textContent =
        "Календарь временно недоступен. Данные подтянутся автоматически после восстановления связи.";
    }
  }
}

loadJewishCalendar();
