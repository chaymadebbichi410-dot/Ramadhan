
// ===============================================
// 🌙 RAMADHAN | رمضان
// التطبيق الكامل - الولايات والمدن التونسية
// ===============================================

// ---------- أدوات الحفظ ----------

function getSaved(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
    } catch {
        return fallback;
    }
}

function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// ===============================================
// 1. التنقل بين الصفحات
// ===============================================

function showSection(id) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const page = document.getElementById(id);
    if (page) page.classList.add("active");

    stopAlarm();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ===============================================
// 2. الصفحة الرئيسية
// ===============================================

function updateHome() {
    const parts = getSaved("ramadhanCompletedParts", []);

    const homeProgress = document.getElementById("homeProgress");
    const homeQuranProgress = document.getElementById("homeQuranProgress");

    if (homeProgress) {
        homeProgress.textContent = `أتممتِ ${parts.length} جزءاً من ختمتك 🌸`;
    }

    if (homeQuranProgress) {
        homeQuranProgress.textContent = `${parts.length} من 30 جزءاً`;
    }
}

// ===============================================
// 3. ختمة القرآن - 30 جزءاً
// ===============================================

const partsContainer = document.getElementById("parts");
let completedParts = getSaved("ramadhanCompletedParts", []);

function displayParts() {
    if (!partsContainer) return;

    partsContainer.innerHTML = "";

    for (let i = 1; i <= 30; i++) {
        const button = document.createElement("button");
        const done = completedParts.includes(i);

        button.className = done ? "part done" : "part";
        button.textContent = done ? `✓ الجزء ${i}` : `الجزء ${i}`;

        button.addEventListener("click", () => {
            if (completedParts.includes(i)) {
                completedParts = completedParts.filter(p => p !== i);
            } else {
                completedParts.push(i);
            }

            save("ramadhanCompletedParts", completedParts);
            displayParts();
            updateHome();
        });

        partsContainer.appendChild(button);
    }

    const progress = document.getElementById("quranProgress");

    if (progress) {
        progress.textContent =
            `أتممتِ ${completedParts.length} من 30 جزءاً 🌸`;
    }

    updateHome();
}

displayParts();

// ===============================================
// 4. المصحف الشريف - 114 سورة
// ===============================================

const surahSelect = document.getElementById("surahSelect");
const quranReader = document.getElementById("quranReader");
const surahInfo = document.getElementById("surahInfo");

let allSurahs = [];

async function loadSurahList() {
    if (!surahSelect) return;

    try {
        const response = await fetch("https://api.alquran.cloud/v1/surah");

        if (!response.ok) throw new Error("Surah list error");

        const result = await response.json();
        allSurahs = result.data;

        surahSelect.innerHTML =
            '<option value="">اختاري السورة</option>';

        allSurahs.forEach(surah => {
            const option = document.createElement("option");
            option.value = surah.number;
            option.textContent = `${surah.number} - ${surah.name}`;
            surahSelect.appendChild(option);
        });

        const lastSurah = localStorage.getItem("ramadhanLastSurah");

        if (lastSurah) {
            surahSelect.value = lastSurah;
            await loadSelectedSurah();
        }

    } catch (error) {
        surahSelect.innerHTML =
            '<option value="">تعذّر تحميل السور</option>';

        if (quranReader) {
            quranReader.textContent =
                "تحققي من الاتصال بالإنترنت وحاولي مرة أخرى.";
        }

        console.error(error);
    }
}

async function loadSelectedSurah() {
    if (!surahSelect || !quranReader || !surahSelect.value) return;

    const number = Number(surahSelect.value);
    quranReader.textContent = "جاري تحميل الآيات...";

    try {
        const response = await fetch(
            `https://api.alquran.cloud/v1/surah/${number}/quran-uthmani`
        );

        if (!response.ok) throw new Error("Quran error");

        const result = await response.json();
        const surah = result.data;

        if (surahInfo) {
            surahInfo.textContent =
                `${surah.name} - ${surah.numberOfAyahs} آية`;
        }

        quranReader.innerHTML = "";

        surah.ayahs.forEach(ayah => {
            const paragraph = document.createElement("p");
            paragraph.className = "quran-ayah";
            paragraph.textContent =
                `${ayah.text} ﴿${ayah.numberInSurah}﴾`;

            quranReader.appendChild(paragraph);
        });

        localStorage.setItem("ramadhanLastSurah", number);

    } catch (error) {
        quranReader.textContent =
            "تعذّر تحميل السورة. حاولي مرة أخرى.";

        console.error(error);
    }
}

if (surahSelect) {
    surahSelect.addEventListener("change", loadSelectedSurah);
}

const previousSurahButton = document.getElementById("previousSurah");
const nextSurahButton = document.getElementById("nextSurah");

if (previousSurahButton && surahSelect) {
    previousSurahButton.addEventListener("click", () => {
        const current = Number(surahSelect.value);

        if (current > 1) {
            surahSelect.value = current - 1;
            loadSelectedSurah();
        }
    });
}

if (nextSurahButton && surahSelect) {
    nextSurahButton.addEventListener("click", () => {
        const current = Number(surahSelect.value);

        if (current < 114) {
            surahSelect.value = current + 1;
            loadSelectedSurah();
        }
    });
}

loadSurahList();

// ===============================================
// 5. الولايات والمدن التونسية
// ===============================================

const tunisianCities = {
    "Tunis": [
        ["Tunis", "تونس"],
        ["La Marsa", "المرسى"],
        ["Le Bardo", "باردو"],
        ["Carthage", "قرطاج"],
        ["Sidi Hassine", "سيدي حسين"],
        ["La Goulette", "حلق الوادي"],
        ["El Omrane", "العمران"],
        ["El Menzah", "المنزه"]
    ],

    "Ariana": [
        ["Ariana", "أريانة"],
        ["Raoued", "رواد"],
        ["La Soukra", "سكرة"],
        ["Ettadhamen", "التضامن"],
        ["Mnihla", "المنيهلة"],
        ["Kalâat el-Andalous", "قلعة الأندلس"],
        ["Sidi Thabet", "سيدي ثابت"]
    ],

    "Ben Arous": [
        ["Ben Arous", "بن عروس"],
        ["Hammam Lif", "حمام الأنف"],
        ["Rades", "رادس"],
        ["El Mourouj", "المروج"],
        ["Megrine", "مقرين"],
        ["Ezzahra", "الزهراء"],
        ["Hammam Chott", "حمام الشط"],
        ["Mornag", "مرناق"]
    ],

    "Manouba": [
        ["Manouba", "منوبة"],
        ["Douar Hicher", "دوار هيشر"],
        ["Oued Ellil", "وادي الليل"],
        ["Tebourba", "طبربة"],
        ["Djedeida", "الجديدة"],
        ["Mornaguia", "المرناقية"],
        ["Borj El Amri", "برج العامري"]
    ],

    "Nabeul": [
        ["Nabeul", "نابل"],
        ["Hammamet", "الحمامات"],
        ["Kelibia", "قليبية"],
        ["Korba", "قربة"],
        ["Menzel Temime", "منزل تميم"],
        ["Dar Chaabane", "دار شعبان"],
        ["Grombalia", "قرمبالية"],
        ["Soliman", "سليمان"],
        ["Beni Khiar", "بني خيار"],
        ["El Haouaria", "الهوارية"]
    ],

    "Zaghouan": [
        ["Zaghouan", "زغوان"],
        ["El Fahs", "الفحص"],
        ["Bir Mcherga", "بئر مشارقة"],
        ["Nadhour", "الناظور"],
        ["Saouaf", "صواف"],
        ["Zriba", "الزريبة"]
    ],

    "Bizerte": [
        ["Bizerte", "بنزرت"],
        ["Menzel Bourguiba", "منزل بورقيبة"],
        ["Mateur", "ماطر"],
        ["Ras Jebel", "رأس الجبل"],
        ["Menzel Jemil", "منزل جميل"],
        ["Sejnane", "سجنان"],
        ["Ghar El Melh", "غار الملح"],
        ["Tinja", "تينجة"],
        ["Utique", "أوتيك"]
    ],

    "Beja": [
        ["Beja", "باجة"],
        ["Medjez el Bab", "مجاز الباب"],
        ["Testour", "تستور"],
        ["Nefza", "نفزة"],
        ["Teboursouk", "تبرسق"],
        ["Amdoun", "عمدون"],
        ["Goubellat", "قبلاط"],
        ["Thibar", "تيبار"]
    ],

    "Jendouba": [
        ["Jendouba", "جندوبة"],
        ["Tabarka", "طبرقة"],
        ["Ain Draham", "عين دراهم"],
        ["Ghardimaou", "غار الدماء"],
        ["Bou Salem", "بوسالم"],
        ["Fernana", "فرنانة"],
        ["Oued Mliz", "وادي مليز"],
        ["Balta Bou Aouane", "بلطة بوعوان"]
    ],

    "Kef": [
        ["Le Kef", "الكاف"],
        ["Dahmani", "الدهماني"],
        ["Tajerouine", "تاجروين"],
        ["Sakiet Sidi Youssef", "ساقية سيدي يوسف"],
        ["Nebeur", "نبر"],
        ["Kalaat Senan", "قلعة سنان"],
        ["Jerissa", "الجريصة"],
        ["Ksour", "القصور"],
        ["El Ksour", "القصور"]
    ],

    "Siliana": [
        ["Siliana", "سليانة"],
        ["Makthar", "مكثر"],
        ["Bou Arada", "بوعرادة"],
        ["Gaafour", "قعفور"],
        ["Kesra", "كسرى"],
        ["Bargou", "برقو"],
        ["El Krib", "الكريب"],
        ["Rouhia", "الروحية"]
    ],

    "Sousse": [
        ["Sousse", "سوسة"],
        ["Hammam Sousse", "حمام سوسة"],
        ["Msaken", "مساكن"],
        ["Enfidha", "النفيضة"],
        ["Akouda", "أكودة"],
        ["Kalaa Kebira", "القلعة الكبرى"],
        ["Kalaa Sghira", "القلعة الصغرى"],
        ["Kondar", "كندار"],
        ["Sidi Bou Ali", "سيدي بوعلي"]
    ],

    "Monastir": [
        ["Monastir", "المنستير"],
        ["Moknine", "المكنين"],
        ["Ksar Hellal", "قصر هلال"],
        ["Jemmal", "جمال"],
        ["Sahline", "الساحلين"],
        ["Bembla", "بنبلة"],
        ["Teboulba", "طبلبة"],
        ["Bekalta", "البقالطة"],
        ["Zeramdine", "زرمدين"]
    ],

    "Mahdia": [
        ["Mahdia", "المهدية"],
        ["Chebba", "الشابة"],
        ["Ksour Essef", "قصور الساف"],
        ["El Jem", "الجم"],
        ["Bou Merdes", "بومرداس"],
        ["Melloulech", "ملولش"],
        ["Sidi Alouane", "سيدي علوان"],
        ["Souassi", "السواسي"],
        ["Chorbane", "شربان"]
    ],

    "Sfax": [
        ["Sfax", "صفاقس"],
        ["Sakiet Ezzit", "ساقية الزيت"],
        ["Sakiet Eddaier", "ساقية الدائر"],
        ["Agareb", "عقارب"],
        ["Jebiniana", "جبنيانة"],
        ["El Hencha", "الحنشة"],
        ["Bir Ali Ben Khalifa", "بئر علي بن خليفة"],
        ["Menzel Chaker", "منزل شاكر"],
        ["Kerkennah", "قرقنة"],
        ["Skhira", "الصخيرة"]
    ],

    "Kairouan": [
        ["Kairouan", "القيروان"],
        ["Haffouz", "حفوز"],
        ["Oueslatia", "الوسلاتية"],
        ["Bou Hajla", "بوحجلة"],
        ["Sbikha", "السبيخة"],
        ["Hajeb El Ayoun", "حاجب العيون"],
        ["Nasrallah", "نصر الله"],
        ["Chebika", "الشبيكة"],
        ["El Ala", "العلا"]
    ],

    "Kasserine": [
        ["Kasserine", "القصرين"],
        ["Sbeitla", "سبيطلة"],
        ["Feriana", "فريانة"],
        ["Foussana", "فوسانة"],
        ["Thala", "تالة"],
        ["Sbiba", "سبيبة"],
        ["Jedelienne", "جدليان"],
        ["Haidra", "حيدرة"],
        ["Majel Bel Abbes", "ماجل بلعباس"],
        ["Ezzouhour", "الزهور"]
    ],

    "Sidi Bouzid": [
        ["Sidi Bouzid", "سيدي بوزيد"],
        ["Regueb", "الرقاب"],
        ["Menzel Bouzaiane", "منزل بوزيان"],
        ["Meknassy", "المكناسي"],
        ["Jilma", "جلمة"],
        ["Bir El Hfay", "بئر الحفي"],
        ["Sidi Ali Ben Aoun", "سيدي علي بن عون"],
        ["Souk Jedid", "السوق الجديد"],
        ["Mezzouna", "المزونة"]
    ],

    "Gabes": [
        ["Gabes", "قابس"],
        ["Mareth", "مارث"],
        ["Matmata", "مطماطة"],
        ["El Hamma", "الحامة"],
        ["Ghannouche", "غنوش"],
        ["Metouia", "المطوية"],
        ["Oudhref", "وذرف"],
        ["Menzel Habib", "منزل الحبيب"],
        ["Nouvelle Matmata", "مطماطة الجديدة"]
    ],

    "Medenine": [
        ["Medenine", "مدنين"],
        ["Djerba Houmt Souk", "جربة حومة السوق"],
        ["Midoun", "ميدون"],
        ["Ajim", "أجيم"],
        ["Ben Guerdane", "بن قردان"],
        ["Zarzis", "جرجيس"],
        ["Beni Khedache", "بني خداش"],
        ["Sidi Makhlouf", "سيدي مخلوف"]
    ],

    "Tataouine": [
        ["Tataouine", "تطاوين"],
        ["Ghomrassen", "غمراسن"],
        ["Remada", "رمادة"],
        ["Bir Lahmar", "بئر الأحمر"],
        ["Dehiba", "ذهيبة"],
        ["Smar", "الصمار"]
    ],

    "Gafsa": [
        ["Gafsa", "قفصة"],
        ["Metlaoui", "المتلوي"],
        ["Redeyef", "الرديف"],
        ["Mdhilla", "المظيلة"],
        ["Moulares", "أم العرائس"],
        ["Sened", "السند"],
        ["El Guettar", "القطار"],
        ["Belkhir", "بلخير"],
        ["Sned", "السند"]
    ],

    "Tozeur": [
        ["Tozeur", "توزر"],
        ["Nefta", "نفطة"],
        ["Degache", "دقاش"],
        ["Tameghza", "تمغزة"],
        ["Hazoua", "حزوة"],
        ["Hamet Jerid", "حامة الجريد"]
    ],

    "Kebili": [
        ["Kebili", "قبلي"],
        ["Douz", "دوز"],
        ["Souk Lahad", "سوق الأحد"],
        ["Faouar", "الفوار"],
        ["Jemna", "جمنة"],
        ["Bechri", "البشري"]
    ]
};

// ===============================================
// اختيار المدن حسب الولاية
// ===============================================

const wilayaSelect = document.getElementById("wilaya");
const citySelect = document.getElementById("city");

function updateCities() {
    if (!wilayaSelect || !citySelect) return;

    const selectedWilaya = wilayaSelect.value;
    const cities = tunisianCities[selectedWilaya] || [];

    citySelect.innerHTML = "";

    cities.forEach(([englishName, arabicName]) => {
        const option = document.createElement("option");

        option.value = englishName;
        option.textContent = arabicName;

        citySelect.appendChild(option);
    });

    const savedCity = localStorage.getItem("ramadhanCity");

    if (savedCity && cities.some(city => city[0] === savedCity)) {
        citySelect.value = savedCity;
    }

    localStorage.setItem("ramadhanWilaya", selectedWilaya);

    if (citySelect.value) {
        localStorage.setItem("ramadhanCity", citySelect.value);
    }
}

// استرجاع الاختيار المحفوظ
if (wilayaSelect && citySelect) {
    const savedWilaya = localStorage.getItem("ramadhanWilaya");
    const savedCity = localStorage.getItem("ramadhanCity");

    if (savedWilaya && tunisianCities[savedWilaya]) {
        wilayaSelect.value = savedWilaya;
    }

    updateCities();

    if (savedCity) {
        const exists = Array.from(citySelect.options)
            .some(option => option.value === savedCity);

        if (exists) citySelect.value = savedCity;
    }

    citySelect.addEventListener("change", () => {
        localStorage.setItem("ramadhanCity", citySelect.value);
        loadPrayerTimes();
        loadRamadanSchedule();
    });
}

// ===============================================
// 6. الموقع الجغرافي ومواقيت الصلاة
// ===============================================

let todayPrayerTimes = {};
let prayerCountdownTimer = null;

let adhanEnabled =
    localStorage.getItem("ramadhanAdhanEnabled") === "true";

let currentLocation = {
    latitude: null,
    longitude: null,
    city: "Tunis",
    country: "Tunisia",
    countryCode: "TN"
};

const prayerNames = [
    ["الفجر", "Fajr"],
    ["الظهر", "Dhuhr"],
    ["العصر", "Asr"],
    ["المغرب", "Maghrib"],
    ["العشاء", "Isha"]
];

function getCalculationMethod() {
    return 18;
}

function getCity() {
    return citySelect?.value || "Tunis";
}

function getWilaya() {
    return wilayaSelect?.value || "Tunis";
}

function getApiDate(date = new Date()) {
    return (
        String(date.getDate()).padStart(2, "0") + "-" +
        String(date.getMonth() + 1).padStart(2, "0") + "-" +
        date.getFullYear()
    );
}

function formatToday() {
    return new Date().toLocaleDateString("ar-TN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// ===============================================
// تحديد الموقع GPS
// ===============================================

function detectUserLocation() {
    if (!navigator.geolocation) {
        alert("المتصفح لا يدعم تحديد الموقع. اختاري الولاية والمدينة يدوياً.");
        return;
    }

    const button = document.getElementById("detectLocationButton");

    if (button) button.textContent = "⏳ جاري تحديد موقعك...";

    navigator.geolocation.getCurrentPosition(
        async position => {
            currentLocation.latitude = position.coords.latitude;
            currentLocation.longitude = position.coords.longitude;

            await getLocationName();

            if (button) {
                button.textContent =
                    `📍 ${currentLocation.city}`;
            }

            await loadPrayerTimes();
            await loadRamadanSchedule();
        },

        error => {
            if (button) {
                button.textContent = "📍 تحديد موقعي تلقائياً";
            }

            if (error.code === 1) {
                alert("لم تسمحي بالوصول إلى الموقع. يمكنك اختيار الولاية والمدينة يدوياً.");
            } else {
                alert("تعذّر تحديد الموقع. تحققي من إعدادات الموقع والإنترنت.");
            }
        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 300000
        }
    );
}

// ===============================================
// معرفة اسم الموقع من GPS
// ===============================================

async function getLocationName() {
    try {
        const url =
            "https://api.bigdatacloud.net/data/reverse-geocode-client" +
            `?latitude=${currentLocation.latitude}` +
            `&longitude=${currentLocation.longitude}` +
            "&localityLanguage=ar";

        const response = await fetch(url);
        if (!response.ok) throw new Error("Location error");

        const data = await response.json();

        currentLocation.city =
            data.city || data.locality || "موقعي الحالي";

        currentLocation.country =
            data.countryName || "بلد غير معروف";

        currentLocation.countryCode =
            data.countryCode || "";

    } catch (error) {
        console.log("تعذّر تحديد اسم الموقع:", error);
    }
}

// ===============================================
// جلب مواقيت الصلاة
// ===============================================

async function getPrayerData(date) {
    const method = getCalculationMethod();

    let url;

    if (
        currentLocation.latitude !== null &&
        currentLocation.longitude !== null
    ) {
        url =
            `https://api.aladhan.com/v1/timings/${date}` +
            `?latitude=${currentLocation.latitude}` +
            `&longitude=${currentLocation.longitude}` +
            `&method=${method}`;
    } else {
        url =
            `https://api.aladhan.com/v1/timingsByCity/${date}` +
            `?city=${encodeURIComponent(getCity())}` +
            `&country=Tunisia` +
            `&method=${method}`;
    }

    const response = await fetch(url);

    if (!response.ok) throw new Error("Prayer API error");

    const result = await response.json();

    if (result.code !== 200) {
        throw new Error("Invalid prayer data");
    }

    return result.data;
}

// ===============================================
// تحميل وعرض مواقيت الصلاة
// ===============================================

async function loadPrayerTimes() {
    const container = document.getElementById("prayerTimes");
    const dateElement = document.getElementById("prayerDate");

    if (!container) return;

    // عند الاختيار اليدوي نلغي GPS
    if (citySelect && wilayaSelect) {
        currentLocation.latitude = null;
        currentLocation.longitude = null;
        currentLocation.city = getCity();
        currentLocation.country = "Tunisia";
        currentLocation.countryCode = "TN";

        localStorage.setItem("ramadhanWilaya", getWilaya());
        localStorage.setItem("ramadhanCity", getCity());
    }

    container.textContent = "جاري تحميل مواقيت الصلاة...";

    try {
        const data = await getPrayerData(getApiDate());

        todayPrayerTimes = data.timings;

        const prayers = [
            ["الفجر", todayPrayerTimes.Fajr],
            ["الشروق", todayPrayerTimes.Sunrise],
            ["الظهر", todayPrayerTimes.Dhuhr],
            ["العصر", todayPrayerTimes.Asr],
            ["المغرب", todayPrayerTimes.Maghrib],
            ["العشاء", todayPrayerTimes.Isha]
        ];

        container.innerHTML = "";

        prayers.forEach(([name, time]) => {
            const card = document.createElement("div");
            card.className = "prayer-card";

            const title = document.createElement("strong");
            title.textContent = name;

            const value = document.createElement("span");
            value.textContent = String(time).split(" ")[0];

            card.append(title, value);
            container.appendChild(card);
        });

        if (dateElement) {
            dateElement.textContent =
                `${formatToday()} - ${getCity()}`;
        }

        updatePrayerCountdown();

    } catch (error) {
        container.textContent =
            "تعذّر تحميل المواقيت. تحققي من الإنترنت أو اختيار المدينة.";

        console.error(error);
    }
}

// ===============================================
// 7. العد التنازلي للصلاة القادمة
// ===============================================

function updatePrayerCountdown() {
    const nameElement = document.getElementById("nextPrayerName");
    const countdownElement = document.getElementById("prayerCountdown");
    const timeElement = document.getElementById("nextPrayerTime");

    if (!nameElement || !countdownElement || !todayPrayerTimes.Fajr) {
        return;
    }

    const now = new Date();

    const prayersToday = prayerNames.map(([name, key]) => {
        const time = String(todayPrayerTimes[key]).split(" ")[0];
        const [hours, minutes] = time.split(":").map(Number);

        const date = new Date(now);
        date.setHours(hours, minutes, 0, 0);

        return { name, date, time };
    });

    let nextPrayer = prayersToday.find(prayer => prayer.date > now);

    if (!nextPrayer) {
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const fajrTime = String(todayPrayerTimes.Fajr).split(" ")[0];
        const [hours, minutes] = fajrTime.split(":").map(Number);

        tomorrow.setHours(hours, minutes, 0, 0);

        nextPrayer = {
            name: "الفجر",
            date: tomorrow,
            time: fajrTime
        };
    }

    const totalSeconds =
        Math.max(0, Math.floor((nextPrayer.date - now) / 1000));

    const hoursLeft = Math.floor(totalSeconds / 3600);
    const minutesLeft = Math.floor((totalSeconds % 3600) / 60);
    const secondsLeft = totalSeconds % 60;

    nameElement.textContent = `الصلاة القادمة: ${nextPrayer.name}`;

    countdownElement.textContent =
        `${String(hoursLeft).padStart(2, "0")}:` +
        `${String(minutesLeft).padStart(2, "0")}:` +
        `${String(secondsLeft).padStart(2, "0")}`;

    if (timeElement) {
        timeElement.textContent = `موعدها: ${nextPrayer.time}`;
    }
}

prayerCountdownTimer = setInterval(updatePrayerCountdown, 1000);

// ===============================================
// زر GPS
// ===============================================

function createLocationButton() {
    const container = document.getElementById("prayerTimes");

    if (!container || document.getElementById("detectLocationButton")) {
        return;
    }

    const button = document.createElement("button");

    button.id = "detectLocationButton";
    button.type = "button";
    button.textContent = "📍 تحديد موقعي تلقائياً";
    button.addEventListener("click", detectUserLocation);

    container.parentNode.insertBefore(button, container);
}

// ===============================================
// 8. الأذان - adhan.ogg
// ===============================================

function updateAdhanStatus(message) {
    const status = document.getElementById("adhanStatus");
    const button = document.getElementById("enableAdhanButton");

    if (status) status.textContent = message;

    if (button) {
        button.textContent = adhanEnabled
            ? "🔔 الأذان مفعّل"
            : "🔕 تفعيل الأذان";
    }
}

function enableAdhan() {
    const audio = document.getElementById("adhanAudio");

    if (!audio) {
        updateAdhanStatus("لم يتم العثور على مشغّل الأذان.");
        return;
    }

    adhanEnabled = true;
    localStorage.setItem("ramadhanAdhanEnabled", "true");

    updateAdhanStatus("تم تفعيل الأذان 🌙 يمكنك تجربة الصوت.");
}

async function testAdhan() {
    const audio = document.getElementById("adhanAudio");

    if (!audio) {
        alert("لم يتم العثور على مشغّل الأذان.");
        return;
    }

    try {
        audio.currentTime = 0;
        await audio.play();
        updateAdhanStatus("الأذان يعمل بنجاح 🌙");
    } catch (error) {
        updateAdhanStatus("تعذّر تشغيل الأذان. تحققي من ملف adhan.ogg.");
        alert("تأكدي من وجود ملف adhan.ogg بجانب index.html.");
        console.error(error);
    }
}

function disableAdhan() {
    const audio = document.getElementById("adhanAudio");

    adhanEnabled = false;
    localStorage.setItem("ramadhanAdhanEnabled", "false");

    if (audio) {
        audio.pause();
        audio.currentTime = 0;
    }

    updateAdhanStatus("تم إيقاف الأذان.");
}

function checkPrayerAdhan() {
    if (!adhanEnabled || !todayPrayerTimes.Fajr) return;

    const now = new Date();

    const currentTime =
        String(now.getHours()).padStart(2, "0") + ":" +
        String(now.getMinutes()).padStart(2, "0");

    const today = now.toDateString();

    prayerNames.forEach(([name, key]) => {
        const prayerTime =
            String(todayPrayerTimes[key]).split(" ")[0];

        const alarmKey = `ramadhanAdhan_${today}_${key}`;

        if (
            currentTime === prayerTime &&
            localStorage.getItem(alarmKey) !== "played"
        ) {
            localStorage.setItem(alarmKey, "played");

            const audio = document.getElementById("adhanAudio");

            if (audio) {
                audio.currentTime = 0;

                audio.play().catch(() => {
                    updateAdhanStatus(
                        `دخل وقت ${name}. افتحي التطبيق لتشغيل الأذان.`
                    );
                });
            }

            updateAdhanStatus(`🕌 حان الآن وقت ${name}`);
        }
    });
}

setInterval(checkPrayerAdhan, 1000);

updateAdhanStatus(
    adhanEnabled ? "الأذان مفعّل 🌙" : "الأذان غير مفعّل."
);

// ===============================================
// 9. جدول رمضان حسب المدينة أو GPS
// ===============================================

function subtractMinutes(time, amount) {
    const parts = String(time).split(" ")[0].split(":");

    const total =
        Number(parts[0]) * 60 + Number(parts[1]) - amount;

    const normalized = (total + 1440) % 1440;

    return (
        String(Math.floor(normalized / 60)).padStart(2, "0") +
        ":" +
        String(normalized % 60).padStart(2, "0")
    );
}

async function loadRamadanSchedule() {
    const container = document.getElementById("ramadanSchedule");
    if (!container) return;

    container.textContent = "جاري تحميل جدول رمضان...";

    try {
        const todayData = await getPrayerData(getApiDate());
        const hijri = todayData.date.hijri;

        let hijriYear = Number(hijri.year);

        if (Number(hijri.month.number) > 9) {
            hijriYear++;
        }

        const method = getCalculationMethod();
        let url;

        if (
            currentLocation.latitude !== null &&
            currentLocation.longitude !== null
        ) {
            url =
                `https://api.aladhan.com/v1/hijriCalendar/${hijriYear}/9` +
                `?latitude=${currentLocation.latitude}` +
                `&longitude=${currentLocation.longitude}` +
                `&method=${method}`;
        } else {
            url =
                `https://api.aladhan.com/v1/hijriCalendarByCity/${hijriYear}/9` +
                `?city=${encodeURIComponent(getCity())}` +
                `&country=Tunisia&method=${method}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error("Ramadan calendar error");

        const result = await response.json();

        if (!result.data || !result.data.length) {
            throw new Error("No Ramadan dates");
        }

        container.innerHTML = "";

        const heading = document.createElement("p");
        heading.textContent =
            `🌙 جدول رمضان ${hijriYear} هـ - ${getCity()}`;

        container.appendChild(heading);

        const table = document.createElement("div");
        table.className = "ramadan-table";

        const header = document.createElement("div");
        header.className = "ramadan-row ramadan-header";

        ["اليوم", "الإمساك", "الفجر", "المغرب"].forEach(text => {
            const cell = document.createElement("strong");
            cell.textContent = text;
            header.appendChild(cell);
        });

        table.appendChild(header);

        result.data.forEach(day => {
            const timings = day.timings;
            const row = document.createElement("div");
            row.className = "ramadan-row";

            const dayCell = document.createElement("span");
            dayCell.textContent = `${day.date.hijri.day} رمضان`;

            const imsakCell = document.createElement("span");

            imsakCell.textContent = timings.Imsak
                ? String(timings.Imsak).split(" ")[0]
                : subtractMinutes(timings.Fajr, 10);

            const fajrCell = document.createElement("span");
            fajrCell.textContent =
                String(timings.Fajr).split(" ")[0];

            const maghribCell = document.createElement("span");
            maghribCell.textContent =
                String(timings.Maghrib).split(" ")[0];

            row.append(dayCell, imsakCell, fajrCell, maghribCell);
            table.appendChild(row);
        });

        container.appendChild(table);

        const note = document.createElement("p");
        note.className = "ramadan-note";

        note.textContent =
            "وقت الإمساك مأخوذ من بيانات المواقيت، وإذا لم يتوفر فهو تقديري قبل الفجر بعشر دقائق. بداية الصيام عند طلوع الفجر الصادق. يُرجى اعتماد التوقيت الرسمي المحلي.";

        container.appendChild(note);

    } catch (error) {
        container.textContent =
            "تعذّر تحميل جدول رمضان. تحققي من الإنترنت وحاولي مجدداً.";

        console.error(error);
    }
}

// ===============================================
// 10. الأعمال اليومية
// ===============================================

const dailyTasks = document.getElementById("dailyTasks");

const tasks = [
    "صلاة الفجر في وقتها",
    "صلاة الظهر",
    "صلاة العصر",
    "صلاة المغرب",
    "صلاة العشاء",
    "قراءة القرآن الكريم",
    "أذكار الصباح",
    "أذكار المساء",
    "الدعاء والاستغفار",
    "الصدقة وفعل الخير"
];

const todayKey = new Date().toDateString();

let dailyData = getSaved("ramadhanDailyData", {
    date: todayKey,
    tasks: {}
});

if (dailyData.date !== todayKey) {
    dailyData = { date: todayKey, tasks: {} };
    save("ramadhanDailyData", dailyData);
}

function displayTasks() {
    if (!dailyTasks) return;

    dailyTasks.innerHTML = "";

    tasks.forEach((task, index) => {
        const label = document.createElement("label");
        label.className = "task";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(dailyData.tasks[index]);

        checkbox.addEventListener("change", () => {
            dailyData.tasks[index] = checkbox.checked;
            save("ramadhanDailyData", dailyData);
            updateDailyProgress();
        });

        const text = document.createElement("span");
        text.textContent = task;

        label.append(checkbox, text);
        dailyTasks.appendChild(label);
    });

    updateDailyProgress();
}

function updateDailyProgress() {
    const progress = document.getElementById("dailyProgress");

    const done = tasks.filter((task, index) =>
        dailyData.tasks[index]
    ).length;

    if (progress) {
        progress.textContent =
            `أنجزتِ ${done} من ${tasks.length} أعمال اليوم 🌸`;
    }
}

function resetDailyTasks() {
    dailyData.tasks = {};
    save("ramadhanDailyData", dailyData);
    displayTasks();
}

displayTasks();

// ===============================================
// 11. التذكير بقراءة القرآن
// ===============================================

const readingTime = document.getElementById("readingTime");
const reminderStatus = document.getElementById("reminderStatus");
const alarmBox = document.getElementById("alarmBox");

let alarmActive = false;
let alarmInterval = null;
let audioContext = null;

function updateReminderStatus() {
    const savedTime = localStorage.getItem("ramadhanReadingTime");

    if (readingTime && savedTime) {
        readingTime.value = savedTime;
    }

    if (reminderStatus) {
        reminderStatus.textContent = savedTime
            ? `تذكيرك اليومي على الساعة ${savedTime} 🌙`
            : "اختاري وقت قراءة القرآن.";
    }
}

async function saveReminder() {
    if (!readingTime || !readingTime.value) {
        alert("اختاري وقت التذكير أولاً 🌸");
        return;
    }

    localStorage.setItem("ramadhanReadingTime", readingTime.value);

    if (
        "Notification" in window &&
        Notification.permission === "default"
    ) {
        try {
            await Notification.requestPermission();
        } catch (error) {
            console.log(error);
        }
    }

    updateReminderStatus();
    alert("تم حفظ التذكير اليومي 🌙");
}

function playAlarmSound() {
    try {
        const AudioClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioClass) return;

        if (!audioContext) audioContext = new AudioClass();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = 880;
        gain.gain.value = 0.15;

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.6);

    } catch (error) {
        console.log(error);
    }
}

function startAlarm() {
    if (alarmActive) return;

    alarmActive = true;

    if (alarmBox) alarmBox.style.display = "block";

    if (
        "Notification" in window &&
        Notification.permission === "granted"
    ) {
        try {
            new Notification("🌙 حان وقت القرآن", {
                body: "حان وقت وردك اليومي من القرآن الكريم."
            });
        } catch (error) {
            console.log(error);
        }
    }

    playAlarmSound();

    alarmInterval = setInterval(() => {
        if (alarmActive) playAlarmSound();
    }, 3500);
}

function stopAlarm() {
    alarmActive = false;

    if (alarmInterval) {
        clearInterval(alarmInterval);
        alarmInterval = null;
    }

    if (alarmBox) alarmBox.style.display = "none";
}

function checkReminder() {
    const savedTime = localStorage.getItem("ramadhanReadingTime");
    if (!savedTime || alarmActive) return;

    const now = new Date();

    const currentTime =
        String(now.getHours()).padStart(2, "0") + ":" +
        String(now.getMinutes()).padStart(2, "0");

    const today = now.toDateString();
    const lastReminder = localStorage.getItem("ramadhanLastReminder");

    if (currentTime === savedTime && lastReminder !== today) {
        localStorage.setItem("ramadhanLastReminder", today);
        startAlarm();
    }
}

updateReminderStatus();
setInterval(checkReminder, 10000);

document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        stopAlarm();
        checkPrayerAdhan();
    }
});

// ===============================================
// 12. أذكار الصباح والمساء
// ===============================================

const morningAzkar = [
    ["أصبحنا وأصبح الملك لله والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.", 1],
    ["رضيت بالله رباً وبالإسلام ديناً وبمحمد ﷺ نبياً.", 3],
    ["سبحان الله وبحمده.", 100],
    ["أستغفر الله وأتوب إليه.", 100],
    ["اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور.", 1],
    ["اللهم إني أسألك العفو والعافية في الدنيا والآخرة.", 1]
];

const eveningAzkar = [
    ["أمسينا وأمسى الملك لله والحمد لله، لا إله إلا الله وحده لا شريك له.", 1],
    ["رضيت بالله رباً وبالإسلام ديناً وبمحمد ﷺ نبياً.", 3],
    ["أعوذ بكلمات الله التامات من شر ما خلق.", 3],
    ["سبحان الله وبحمده.", 100],
    ["أستغفر الله وأتوب إليه.", 100],
    ["اللهم إني أسألك العفو والعافية في الدنيا والآخرة.", 1]
];

function displayAzkar(containerId, list, storageKey) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const counts = getSaved(storageKey, {});
    container.innerHTML = "";

    list.forEach(([text, target], index) => {
        const card = document.createElement("div");
        card.className = "zikr-card";

        const paragraph = document.createElement("p");
        paragraph.textContent = text;

        const count = document.createElement("span");
        count.textContent = `${counts[index] || 0} / ${target}`;

        const button = document.createElement("button");
        button.textContent =
            (counts[index] || 0) >= target ? "اكتمل ✓" : "تسبيح";

        button.disabled = (counts[index] || 0) >= target;

        button.addEventListener("click", () => {
            counts[index] = Math.min((counts[index] || 0) + 1, target);
            save(storageKey, counts);

            count.textContent = `${counts[index]} / ${target}`;

            if (counts[index] >= target) {
                button.textContent = "اكتمل ✓";
                button.disabled = true;
            }
        });

        card.append(paragraph, count, button);
        container.appendChild(card);
    });
}

displayAzkar("morning", morningAzkar, "ramadhanMorningAzkar");
displayAzkar("evening", eveningAzkar, "ramadhanEveningAzkar");

// ===============================================
// 13. الأدعية
// ===============================================

const duas = [
    "اللهم إنك عفو تحب العفو فاعف عني.",
    "ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار.",
    "رب اشرح لي صدري ويسر لي أمري.",
    "اللهم أعني على ذكرك وشكرك وحسن عبادتك.",
    "اللهم تقبل منا الصيام والقيام وصالح الأعمال.",
    "ربنا تقبل منا إنك أنت السميع العليم.",
    "اللهم اهدني وسددني.",
    "اللهم اغفر لي ولوالدي وللمؤمنين والمؤمنات.",
    "يا مقلب القلوب ثبت قلبي على دينك.",
    "اللهم ارزقني علماً نافعاً وعملاً صالحاً.",
    "اللهم اجعل القرآن ربيع قلبي ونور صدري.",
    "اللهم بلغنا ليلة القدر وأعنا على قيامها."
];

function displayDuas() {
    const container = document.getElementById("duaList");
    if (!container) return;

    container.innerHTML = "";

    duas.forEach(dua => {
        const card = document.createElement("div");
        card.className = "dua-card";

        const paragraph = document.createElement("p");
        paragraph.textContent = dua;

        const button = document.createElement("button");
        button.textContent = "نسخ الدعاء";

        button.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(dua);
                button.textContent = "تم النسخ ✓";
            } catch {
                button.textContent = "النسخ غير متاح";
            }
        });

        card.append(paragraph, button);
        container.appendChild(card);
    });
}

displayDuas();

// ===============================================
// 14. التاريخ الهجري
// ===============================================

async function loadHijriDate() {
    const elements = document.querySelectorAll("#hijriDate");
    if (!elements.length) return;

    const now = new Date();

    const date =
        `${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}`;

    try {
        const response = await fetch(
            `https://api.aladhan.com/v1/gToH/${date}`
        );

        if (!response.ok) throw new Error("Hijri date error");

        const result = await response.json();
        const hijri = result.data.hijri;

        const hijriText =
            `${hijri.day} ${hijri.month.ar} ${hijri.year} هـ`;

        elements.forEach(element => {
            element.textContent = hijriText;
        });

    } catch (error) {
        elements.forEach(element => {
            element.textContent = "تعذّر تحميل التاريخ الهجري.";
        });

        console.error(error);
    }
}

loadHijriDate();

// ===============================================
// 15. المسابقة الإسلامية
// ===============================================

const questions = [
    {
        question: "كم عدد أجزاء القرآن الكريم؟",
        answers: ["20", "30", "40"],
        correct: 1
    },
    {
        question: "ما اسم الشهر الذي نصوم فيه؟",
        answers: ["شعبان", "رمضان", "شوال"],
        correct: 1
    },
    {
        question: "ما أول سورة في المصحف؟",
        answers: ["الفاتحة", "البقرة", "الإخلاص"],
        correct: 0
    },
    {
        question: "كم عدد الصلوات المفروضة؟",
        answers: ["3", "4", "5"],
        correct: 2
    },
    {
        question: "ما الليلة التي هي خير من ألف شهر؟",
        answers: ["ليلة القدر", "ليلة الجمعة", "ليلة العيد"],
        correct: 0
    },
    {
        question: "ما العيد الذي يأتي بعد رمضان؟",
        answers: ["عيد الأضحى", "عيد الفطر", "رأس السنة"],
        correct: 1
    },
    {
        question: "ما أطول سورة في القرآن؟",
        answers: ["البقرة", "آل عمران", "النساء"],
        correct: 0
    },
    {
        question: "في أي شهر يكون الحج؟",
        answers: ["رمضان", "ذو الحجة", "محرم"],
        correct: 1
    }
];

let currentQuestion = 0;
let quizScore = 0;

function displayQuestion() {
    const area = document.getElementById("quizArea");
    const result = document.getElementById("quizResult");

    if (!area) return;

    if (currentQuestion >= questions.length) {
        area.innerHTML = "انتهت المسابقة 🌸";

        if (result) {
            result.textContent =
                `نتيجتك: ${quizScore} من ${questions.length}`;
        }

        return;
    }

    const question = questions[currentQuestion];
    area.innerHTML = "";

    const title = document.createElement("h3");
    title.textContent =
        `السؤال ${currentQuestion + 1}: ${question.question}`;

    area.appendChild(title);

    question.answers.forEach((answer, index) => {
        const button = document.createElement("button");
        button.textContent = answer;

        button.addEventListener("click", () => {
            const buttons = area.querySelectorAll("button");
            buttons.forEach(item => item.disabled = true);

            if (index === question.correct) {
                quizScore++;
                button.textContent += " ✓ إجابة صحيحة";
            } else {
                button.textContent += " ✗";
                buttons[question.correct].textContent +=
                    " ✓ الإجابة الصحيحة";
            }

            if (result) result.textContent = "أحسنتِ! تابعي 🌷";

            const nextButton = document.createElement("button");
            nextButton.textContent = "السؤال التالي";

            nextButton.addEventListener("click", () => {
                currentQuestion++;
                displayQuestion();
            });

            area.appendChild(nextButton);
        });

        area.appendChild(button);
    });
}

function startQuiz() {
    currentQuestion = 0;
    quizScore = 0;

    const result = document.getElementById("quizResult");
    if (result) result.textContent = "";

    displayQuestion();
}

startQuiz();

// ===============================================
// 16. السبحة - كل ذكر 33 مرة
// ===============================================

const tasbihItems = [
    "سبحان الله",
    "الحمد لله",
    "الله أكبر"
];

let tasbihData = getSaved("ramadhanTasbih33", [0, 0, 0]);

function displayTasbih() {
    const container = document.getElementById("tasbihList");
    if (!container) return;

    container.innerHTML = "";

    tasbihItems.forEach((name, index) => {
        const countValue = tasbihData[index] || 0;

        const card = document.createElement("div");
        card.className = "tasbih-card";

        const title = document.createElement("h3");
        title.textContent = name;

        const count = document.createElement("p");
        count.textContent = `${countValue} / 33`;

        const button = document.createElement("button");
        button.textContent =
            countValue >= 33 ? "اكتمل ✓" : "سبّحي";

        button.disabled = countValue >= 33;

        button.addEventListener("click", () => {
            if (tasbihData[index] >= 33) return;

            tasbihData[index]++;
            save("ramadhanTasbih33", tasbihData);
            displayTasbih();
        });

        card.append(title, count, button);
        container.appendChild(card);
    });

    const message = document.getElementById("tasbihMessage");

    if (message) {
        message.textContent =
            tasbihData.every(value => value >= 33)
                ? "ما شاء الله! أتممتِ الأذكار الثلاثة 🌸"
                : "واصلي الذكر، خطوة بخطوة 🤍";
    }
}

function resetAllTasbih() {
    tasbihData = [0, 0, 0];
    save("ramadhanTasbih33", tasbihData);
    displayTasbih();
}

displayTasbih();

// ===============================================
// 17. تثبيت التطبيق PWA
// ===============================================

let installPrompt = null;

window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;

    const button = document.getElementById("installButton");

    if (button) {
        button.style.display = "inline-block";
    }
});

async function installRamadhan() {
    if (!installPrompt) {
        alert(
            "افتحي قائمة Chrome واختاري Install app أو Ajouter à l'écran d'accueil."
        );
        return;
    }

    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
}

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => console.log("Ramadhan PWA ready 🌙"))
            .catch(error => console.log("Service Worker:", error));
    });
}

// ===============================================
// 18. تشغيل التطبيق
// ===============================================

createLocationButton();
loadPrayerTimes();
loadRamadanSchedule();
updateHome();

console.log("🌙 Ramadhan application is ready!");
