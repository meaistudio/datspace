
const GOOGLE_SHEET_PUBLISHED_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRHBPPj241wfjmAvM2H5WFBC7fnwizWrVWJO4lJ2uQgMUvzOjMp97Oi_dmbLza49zB0DjLxLOamp0OW/pubhtml";
const GOOGLE_SHEET_CSV_URL = GOOGLE_SHEET_PUBLISHED_URL.replace("/pubhtml", "/pub?output=csv");

let EVENT_DATA = {
    title: "NO SIGNAL",
    flyerImage: "dats.png",
    description: "DATSPACE.CLUB",
    details: [
        "// OFFLINE MODE",
        "// STAND BY",
        "// RECALIBRATING FREQUENCIES"
    ],
    footerNote: "DAT SPACE operates in <br> irregular frequencies.",
    registrationLink: "https:datspace.club",
    ticketLink: "https:datspace.club"
};

function parseCSV(csvText) {
    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < csvText.length; i++) {
        const char = csvText[i];
        const nextChar = csvText[i + 1];

        if (char === '"' && insideQuotes && nextChar === '"') {
            value += '"';
            i++;
        } else if (char === '"') {
            insideQuotes = !insideQuotes;
        } else if (char === "," && !insideQuotes) {
            row.push(value.trim());
            value = "";
        } else if ((char === "\n" || char === "\r") && !insideQuotes) {
            if (value || row.length) {
                row.push(value.trim());
                rows.push(row);
                row = [];
                value = "";
            }
            if (char === "\r" && nextChar === "\n") i++;
        } else {
            value += char;
        }
    }

    if (value || row.length) {
        row.push(value.trim());
        rows.push(row);
    }

    return rows.filter(r => r.some(cell => cell !== ""));
}

function normalizeKey(key) {
    return String(key || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "")
        .replace(/_/g, "");
}

function mapSheetRowsToEventData(rows) {
    if (!rows || rows.length < 2) return null;

    const headers = rows[0].map(normalizeKey);
    const hasTitleHeader = headers.includes("title");
    const hasValueHeader = headers.includes("value");
    const hasKeyHeader = headers.includes("key") || headers.includes("field");

    let dataMap = {};

    // Format 1: key | value
    if (hasKeyHeader && hasValueHeader) {
        const keyIndex = headers.includes("key") ? headers.indexOf("key") : headers.indexOf("field");
        const valueIndex = headers.indexOf("value");

        rows.slice(1).forEach(row => {
            const key = normalizeKey(row[keyIndex]);
            const value = row[valueIndex] || "";
            if (key) dataMap[key] = value;
        });
    }

    // Format 2: title | flyerImage | description | detail1 | detail2 | detail3
    if (hasTitleHeader) {
        const dataRow = rows[1] || [];
        headers.forEach((header, index) => {
            if (header) dataMap[header] = dataRow[index] || "";
        });
    }

    if (!dataMap.title) return null;

    const details = [
        dataMap.detail1,
        dataMap.detail2,
        dataMap.detail3,
        dataMap.detail4,
        dataMap.detail5
    ].filter(Boolean);

    if (dataMap.details) {
        dataMap.details
            .split("|")
            .map(item => item.trim())
            .filter(Boolean)
            .forEach(item => details.push(item));
    }

    return {
        title: dataMap.title || EVENT_DATA.title,
        flyerImage: dataMap.flyerimage || dataMap.flyer || dataMap.image || EVENT_DATA.flyerImage,
        description: dataMap.description || EVENT_DATA.description,
        details: details.length ? details : EVENT_DATA.details,
        footerNote: dataMap.footernote || dataMap.footer || EVENT_DATA.footerNote,
        registrationLink: dataMap.registrationlink || dataMap.registerlink || dataMap.registration || EVENT_DATA.registrationLink,
        ticketLink: dataMap.ticketlink || dataMap.ticket || EVENT_DATA.ticketLink
    };
}

async function fetchEventDataFromSheet() {
    try {
        const response = await fetch(GOOGLE_SHEET_CSV_URL, { cache: "no-store" });
        if (!response.ok) throw new Error("Google Sheet CSV tidak bisa dibaca");

        const csvText = await response.text();
        const rows = parseCSV(csvText);
        const sheetEventData = mapSheetRowsToEventData(rows);

        if (sheetEventData) {
            EVENT_DATA = sheetEventData;
            console.log("EVENT_DATA loaded from Google Sheet:", EVENT_DATA);
        } else {
            console.warn("Format Google Sheet belum sesuai. Website memakai fallback EVENT_DATA.");
        }
    } catch (error) {
        console.warn("Gagal load event dari Google Sheet. Website memakai fallback EVENT_DATA.", error);
    }
}

const ARCHIVE_PROJECTS = [
    {   
        title: "I SAW IT", 
        artist: "Divabhwn", 
        link: "/internet-art/i-saw-it/", 
        desc: "Flashlight interface exploring palm monoculture visibility." 
    },

    {   
        title: "FINDING DATA", 
        artist: "DATs", 
        link: "/internet-art/finding-data/", 
        desc: "Interactive signal hunting through fragmented digital traces." 
    },

    {   
        title: "BUBBLE", 
        artist: "DATs", 
        link: "/internet-art/bubble/", 
        desc: "Interactive bubble environment exploring spatial drift and digital fragility." 
    },

    {   
        title: "AUTO CUAN APOCALYPSE", 
        artist: "Divabhwn", 
        link: "/internet-art/judol/", 
        desc: "Hyperstimulated pop-up ecosystem simulating digital gambling spam, algorithmic manipulation, and attention hijacking culture in Indonesia." 
    },

    {   
        title: "ADEP ADEP-IN", 
        artist: "Divabhwn", 
        link: "/internet-art/adep-adepin/", 
        desc: "A ceremonial land-buying simulator where legality appears instantly, a fatherly voice approves every transaction, and ownership quietly mutates into unsolicited aspiration. Click “BELI” until property becomes prophecy." 
    },

    {   
        title: "DEMOTIVATED", 
        artist: "Divabhwn", 
        link: "/internet-art/demotivated/", 
        desc: "An impossible puzzle interface where completion continuously escapes. A study of avoidance mechanics, user persistence, and quiet digital resistance." 
    },

    {   
        title: "ID-ONT-KNOW", 
        artist: "DATs", 
        link: "/internet-art/id-ont-know", 
        desc: "A generative scan-field interface where identity fragments into data structures. A study of system mapping, signal inversion, and constructed technical myth." 
    },

    {   
        title: "OMG", 
        artist: "DATs", 
        link: "/internet-art/omg/", 
        desc: "A modular self-generating system operating without central control." 
    },

    {   
        title: "REDGREENBLUE", 
        artist: "DATs", 
        link: "/internet-art/redgreenblue/", 
        desc: "A fragmented visual system where nodes, signals, and artificial connections continuously reconfigure themselves." 
    },

    {   
        title: "DNA DATA", 
        artist: "DATs", 
        link: "/internet-art/dna-data/", 
        desc: "A generative DNA structure where coordinates, color systems (RGB–CMYK), and interaction continuously reshape a living data organism." 
    },

    {   
        title: "Co-Creation Playground", 
        artist: "Sandywinata", 
        link: "https://sandywinata.co/dats_sandywinata.co.html", 
        desc: "For introverts who don't know how to start a convo" 
    },

    {   
        title: "LUU", 
        artist: "Divabhwn", 
        link: "/internet-art/luu/", 
        desc: "A loop of Bali’s waste crisis—trucks keep moving as landfills close." 
    },

    {   
        title: "IS EDITING FREE?", 
        artist: "Aga Mahesa", 
        link: "/internet-art/is-editing-free/", 
        desc: "Yeah of course editing is free.. so do it yourself." 
    },

    {   
        title: "DNS (Dots Network Selfie)", 
        artist: "Rai Gilang Atmadhi (RGA)", 
        link: "/internet-art/dns/", 
        desc: "An experiment that utilizes real-time pixel sampling to manipulate a dynamic particle system. By processing camera feed data, the system drives particle behavior based on visual input, creating a seamless bridge between physical movement and generative digital art." 
    },

    {   
        title: "DATSEQUENCER", 
        artist: "DATs", 
        link: "/internet-art/datsequencer/", 
        desc: "An experimental system that translates rhythmic structures into evolving visual text. Driven by real-time audio signals, each frequency layer reshapes typography, layout, and density—forming a continuous dialogue between sound, structure, and generative composition." 
    },
    
    {   
        title: "SQUARECLICK", 
        artist: "DATs", 
        link: "/internet-art/squareclick/", 
        desc: "An interactive primary color box that transforms a dynamic box Grid into a live sound matrix." 
    },
   
    {   
        title: "FOLLOW ARROW CURSOR", 
        artist: "DATs", 
        link: "/internet-art/cursor/", 
        desc: "Interactive web piece. A screen full of glowing arrows turns to follow your cursor wherever it goes." 
    },
    {   
        title: "POWER SOCKET", 
        artist: "DATs", 
        link: "/internet-art/powersocket/", 
        desc: "An endless swarm of CMY power sockets drifts through black space, reshaping into helixes, tunnels and arches while the camera glides around them." 
    },
    {   
        title: "Janus (2026)", 
        artist: "tiengiungtong", 
        link: "https://janus.trinon.org/", 
        desc: "It‘s a web-based work that exists alongside a limited-edition circular artist’s book. I‘d rather not explain it. Please describe it however you experienced it. I’m curious how you‘ll see it!" 
    },
    {   
        title: "Standalone", 
        artist: "XMPORT", 
        link: "/internet-art/standalone/", 
        desc: "Try stopping Indonesia reserve leak. And kill the devilish parasite by tapping them." 
    }
];

const COLLABORATION_PROJECTS = [
    { 
        title: "FUNTIME EP", 
        artist: "DATs X FUNTIME", 
        link: "/internet-art/collaboration/funtime", 
        desc: "Galaxy for FUNTIME World" 
    },
       { 
        title: "IMADJI CUP COLLECTOR", 
        artist: "IMADJI X DATS", 
        link: "internet-art/collaboration/sponsorship/imadji", 
        desc: "Collect the ice and bean as much as you can !" 
    }
];
/* ======================================================== */
/* 88x31 BUTTONS                                            */
/* ======================================================== */
/* Tombol untuk event program (DOCUMENTATION_ARCHIVE) dan karya
   (ARCHIVE_PROJECTS, COLLABORATION_PROJECTS) DIBUAT OTOMATIS.
   Cukup tambah data seperti biasa → tombolnya muncul sendiri di strip.

   Mau pakai gambar tombol buatan sendiri untuk satu entri?
   Tambahkan  button: "buttons/nama-file.svg"  di datanya,
   atau daftarkan di CUSTOM_BUTTONS di bawah.

   Tombol tetap (identitas, slogan, kontak):
   go: tab tujuan | href: link luar */
const BUTTON_WALL_START = [
    { src: "buttons/datspace.svg",         alt: "DATSPACE",                  go: "HOME" },
    { src: "buttons/dats-glitch.svg",      alt: "DATs",                      go: "HOME" },
    { src: "buttons/dats-in.svg",          alt: "DATs_In",                   go: "DATS_IN" },
    { src: "buttons/dats-out.svg",         alt: "DATs_Out",                  go: "DATS_OUT" },
    { src: "buttons/dats-to.svg",          alt: "DATs_To",                   go: "DATS_TO" }
];

const BUTTON_WALL_INTERNET_ART = { src: "buttons/internet-art.svg", alt: "INTERNET ART ARCHIVE", go: "INTERNET-ART" };

const BUTTON_WALL_END = [
    { src: "buttons/meai-studio.svg",      alt: "MEAI STUDIO",               go: "LOCATION" },
    { src: "buttons/denpasar-bali.svg",    alt: "DENPASAR BALI",             go: "LOCATION" },
    { src: "buttons/noise-is-data.svg",    alt: "NOISE IS DATA" },
    { src: "buttons/trial-error.svg",      alt: "TRIAL & ERROR" },
    { src: "buttons/irregular-freq.svg",   alt: "IRREGULAR FREQUENCIES" },
    { src: "buttons/no-stage.svg",         alt: "NO STAGE NO HIERARCHY" },
    { src: "buttons/best-viewed-1bit.svg", alt: "BEST VIEWED IN 1-BIT MODE" },
    { src: "buttons/ig-dats.svg",          alt: "@_____dats",                href: "https://instagram.com/_____dats" },
    { src: "buttons/mail-dats.svg",        alt: "info@datspace.club",        href: "mailto:info@datspace.club" }
];

/* Gambar tombol buatan tangan: kunci = id dokumentasi atau judul karya */
const CUSTOM_BUTTONS = {
    "dats_out1": "buttons/byob.svg",
    "dats_out2": "buttons/tuturangring.svg",
    "dats_out3": "buttons/the-dome.svg",
    "FUNTIME EP": "buttons/dats-x-funtime.svg",
    "IMADJI CUP COLLECTOR": "buttons/imadji-x-dats.svg"
};

/* ---------- Generator SVG 88x31 (1-bit + dither) ---------- */
function cleanText(html) {
    return String(html || "")
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]*>/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function escapeXML(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function hashString(text) {
    let h = 0;
    for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
    return Math.abs(h);
}

/* Teks dipadatkan agar selalu muat di lebar tertentu */
function svgText(text, { x, y, size, max, perChar, fill = "#fff", bold = false, anchor = "start" }) {
    const width = Math.min(max, Math.max(4, text.length * perChar));
    return `<text x="${x}" y="${y}" font-size="${size}"${bold ? ' font-weight="bold"' : ""} fill="${fill}" text-anchor="${anchor}" lengthAdjust="spacingAndGlyphs" textLength="${width}">${escapeXML(text)}</text>`;
}

const SVG_BLINK = '<animate attributeName="opacity" values="1;0" dur="1s" calcMode="discrete" repeatCount="indefinite"/>';

function svgButton(body) {
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="31" viewBox="0 0 88 31" shape-rendering="crispEdges" font-family="Consolas, 'Courier New', monospace">` +
        `<defs><pattern id="d50" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#fff"/><rect x="1" y="1" width="1" height="1" fill="#fff"/></pattern>` +
        `<pattern id="d25" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#fff"/></pattern></defs>` +
        `<rect width="88" height="31" fill="#000"/>${body}` +
        `<rect x="0.5" y="0.5" width="87" height="30" fill="none" stroke="#fff"/></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg).replace(/'/g, "%27");
}

/* Event program: [IN/OUT/TO] + kode event + judul */
function makeDocButton(id, doc) {
    const title = cleanText(doc.title);
    const parts = title.split(/\s+[—–-]\s+/);
    const code = parts[0] || id.toUpperCase();
    const rest = (parts.slice(1).join(" ") || doc.date || "").toUpperCase().slice(0, 26);
    const label = String(doc.parentProgram || "").replace("DATS_", "") || "DATs";

    const accent = hashString(id) % 2 === 0
        ? `<rect x="80" y="4" width="4" height="7" fill="#fff">${SVG_BLINK}</rect>`
        : `<rect x="2" y="2" width="2" height="27" fill="url(#d50)"><animate attributeName="x" from="2" to="84" dur="2.4s" repeatCount="indefinite"/></rect>`;

    return svgButton(
        `<rect x="2" y="2" width="26" height="27" fill="#fff"/>` +
        svgText(label, { x: 15, y: 19.5, size: 10, max: 22, perChar: 7, fill: "#000", bold: true, anchor: "middle" }) +
        svgText(code, { x: 32, y: 12, size: 9, max: 46, perChar: 5.4, bold: true }) +
        `<rect x="32" y="15" width="52" height="1" fill="url(#d50)"/>` +
        svgText(rest, { x: 32, y: 25, size: 6, max: 52, perChar: 3.6 }) +
        accent
    );
}

/* Karya Internet Art: "BY ARTIST" + judul di kotak putih */
function makeProjectButton(project, header) {
    const title = cleanText(project.title).toUpperCase();
    const top = (header || "BY " + cleanText(project.artist)).toUpperCase().slice(0, 26);
    const variant = hashString(title) % 3;

    let box;
    if (title.length > 15) {
        /* Judul panjang: teks berjalan di dalam kotak */
        box =
            `<clipPath id="c"><rect x="4" y="14" width="80" height="13"/></clipPath>` +
            `<rect x="4" y="14" width="80" height="13" fill="#fff"/>` +
            `<g clip-path="url(#c)"><text y="24" font-size="9" font-weight="bold" fill="#000">${escapeXML(title + "  *  " + title)}` +
            `<animate attributeName="x" from="6" to="${-(title.length + 5) * 5.5 + 6}" dur="${Math.max(4, title.length * 0.35)}s" repeatCount="indefinite"/></text></g>`;
    } else if (variant === 1) {
        /* Latar dither, kotak hitam, teks putih */
        box =
            `<rect x="2" y="14" width="84" height="13" fill="url(#d50)"/>` +
            `<rect x="8" y="15" width="72" height="11" fill="#000"/>` +
            svgText(title, { x: 44, y: 23.5, size: 9, max: 68, perChar: 5.6, bold: true, anchor: "middle" });
    } else {
        box =
            `<rect x="4" y="14" width="80" height="13" fill="#fff"/>` +
            svgText(title, { x: 44, y: 24, size: 9, max: 74, perChar: 5.6, fill: "#000", bold: true, anchor: "middle" });
    }

    const accent = variant === 2
        ? `<rect x="2" y="14" width="2" height="13" fill="url(#d50)">${SVG_BLINK}</rect><rect x="84" y="14" width="2" height="13" fill="url(#d50)">${SVG_BLINK}</rect>`
        : "";

    return svgButton(
        svgText(top, { x: 44, y: 10.5, size: 6, max: 78, perChar: 3.6, anchor: "middle" }) +
        box + accent
    );
}

function isExternalLink(href) {
    return /^(https?:|mailto:)/i.test(href) && !/datspace\.club/i.test(href);
}

/* Gabungan semua tombol untuk strip (dihitung saat strip dibuat) */
let STRIP_BUTTONS = [];

function collectStripButtons() {
    const docButtons = Object.entries(DOCUMENTATION_ARCHIVE).map(([id, doc]) => ({
        src: doc.button || CUSTOM_BUTTONS[id] || makeDocButton(id, doc),
        alt: cleanText(doc.title),
        doc: id
    }));

    const projectButtons = ARCHIVE_PROJECTS.map(project => ({
        src: project.button || CUSTOM_BUTTONS[project.title] || makeProjectButton(project),
        alt: `${cleanText(project.title)} by ${cleanText(project.artist)}`,
        href: project.link
    }));

    const collabButtons = COLLABORATION_PROJECTS.map(project => ({
        src: project.button || CUSTOM_BUTTONS[project.title] || makeProjectButton(project, "COLLAB * " + cleanText(project.artist)),
        alt: `${cleanText(project.title)} by ${cleanText(project.artist)}`,
        href: project.link
    }));

    return [
        ...BUTTON_WALL_START,
        ...docButtons,
        BUTTON_WALL_INTERNET_ART,
        ...projectButtons,
        ...collabButtons,
        ...BUTTON_WALL_END
    ];
}

/* Cadangan: kalau file gambar tombol (buttons/*.svg) gagal dimuat,
   ganti dengan tombol yang dibuat script dari teks alt-nya */
function fallbackButtonSrc(i) {
    const btn = STRIP_BUTTONS[i] || {};
    return makeProjectButton({ title: btn.alt || "DATSPACE", artist: "" }, "DATSPACE.CLUB");
}

function buttonHTML(btn, i) {
    const alt = escapeXML(btn.alt);
    const img = `<img src="${btn.src}" width="88" height="31" alt="${alt}" onerror="this.onerror=null;this.src=fallbackButtonSrc(${i})">`;

    if (btn.href) {
        const target = isExternalLink(btn.href) ? ' target="_blank" rel="noopener"' : "";
        return `<a class="btn88" href="${btn.href}"${target} title="${alt}">${img}</a>`;
    }
    if (btn.go || btn.doc) {
        return `<span class="btn88" onclick="openButton(${i})" title="${alt}">${img}</span>`;
    }
    return `<span class="btn88 btn88-static" title="${alt}">${img}</span>`;
}

/* DATABASE DOKUMENTASI UNIVERSAL */
const DOCUMENTATION_ARCHIVE = {
    "dats_in1": {
        parentProgram: "DATS_IN",
        title: "DATs_In1 — Live Code'MAS Music <br>081226",
        date: "December 8, 2026",
        location: "MEAI Studio",
        manifesto: "Live Coding Music Performance <br><br> DEDY WIJAYA <br> GABRIEL CHRISTIAN <br> DIANYST <br> MARIA ARISTYA <br> DIVABHWN <br><br> This live code session will activate the internal studioas a controlled environment for experimentation,rehearsal, and audiovisual testing.",
        media: Array.from({ length: 36 }, (_, i) => `DATs_In/DATs_In1/Documentation/img${i + 1}.webp`)
    },
    "dats_out1": {
        parentProgram: "DATS_OUT",
        title: "DATs_Out1 — BYOB 140226",
        date: "February 14, 2026",
        location: "KROMA 1984 Madahuis, Denpasar",
        manifesto: "DATs_Out1 was born from the desire to step outside the safe room and ignite the city in its rawest form. <br><br>For one night, an outdoor space in Denpasar was hacked into a projection field, no stage, no hierarchy. <br><br>Everyone arrived carrying their own projector, colliding visuals, light, and ideas directly into space. The format adopted the BYOB (Bring Your Own Beamer) concept a collective exhibition practice initiated by Rafaël Rozendaal where large scale exhibitions can emerge from the courage to share tools and territory.",
        media: [
            "DATs_Out/DATs_Out1/Documentation/img1.jpg",
            "DATs_Out/DATs_Out1/Documentation/img2.jpg",
            "DATs_Out/DATs_Out1/Documentation/img3.jpg",
            "DATs_Out/DATs_Out1/Documentation/img4.jpg",
            "DATs_Out/DATs_Out1/Documentation/img5.jpg",
            "DATs_Out/DATs_Out1/Documentation/img6.jpg",
            "DATs_Out/DATs_Out1/Documentation/img7.jpg",
            "DATs_Out/DATs_Out1/Documentation/img8.jpg",
            "DATs_Out/DATs_Out1/Documentation/img9.jpg",
            "DATs_Out/DATs_Out1/Documentation/img10.jpg",
            "DATs_Out/DATs_Out1/Documentation/img11.jpg",
            "DATs_Out/DATs_Out1/Documentation/img12.jpg",
            "DATs_Out/DATs_Out1/Documentation/img13.jpg",
            "DATs_Out/DATs_Out1/Documentation/img14.jpg",
            "DATs_Out/DATs_Out1/Documentation/img15.jpg",
            "DATs_Out/DATs_Out1/Documentation/img16.jpg",
            "DATs_Out/DATs_Out1/Documentation/img17.jpg",
            "DATs_Out/DATs_Out1/Documentation/img18.jpg",
            "DATs_Out/DATs_Out1/Documentation/img19.jpg",
            "DATs_Out/DATs_Out1/Documentation/img20.jpg",
            "DATs_Out/DATs_Out1/Documentation/img21.jpg",
            "DATs_Out/DATs_Out1/Documentation/img22.jpg",
            "DATs_Out/DATs_Out1/Documentation/img23.jpg",
            "DATs_Out/DATs_Out1/Documentation/img24.jpg",
            "DATs_Out/DATs_Out1/Documentation/img25.jpg",
            "DATs_Out/DATs_Out1/Documentation/img26.jpg",
            "DATs_Out/DATs_Out1/Documentation/img27.jpg",
            "DATs_Out/DATs_Out1/Documentation/img28.jpg",
            "DATs_Out/DATs_Out1/Documentation/img29.jpg",
            "DATs_Out/DATs_Out1/Documentation/img30.jpg",
            "DATs_Out/DATs_Out1/Documentation/img31.jpg",
            "DATs_Out/DATs_Out1/Documentation/img32.jpg",
            "DATs_Out/DATs_Out1/Documentation/img33.jpg",
            "DATs_Out/DATs_Out1/Documentation/img34.jpg",
            "DATs_Out/DATs_Out1/Documentation/img35.jpg",
            "DATs_Out/DATs_Out1/Documentation/img36.jpg",
            "DATs_Out/DATs_Out1/Documentation/img37.jpg",
            "DATs_Out/DATs_Out1/Documentation/img38.jpg",
            "DATs_Out/DATs_Out1/Documentation/img39.jpg",
            "DATs_Out/DATs_Out1/Documentation/img40.jpg",
            "DATs_Out/DATs_Out1/Documentation/img41.jpg",
            "DATs_Out/DATs_Out1/Documentation/img42.jpg",
            "DATs_Out/DATs_Out1/Documentation/img43.jpg",
            "DATs_Out/DATs_Out1/Documentation/img44.jpg",
            "DATs_Out/DATs_Out1/Documentation/img45.jpg",
            "DATs_Out/DATs_Out1/Documentation/img46.jpg",
            "DATs_Out/DATs_Out1/Documentation/img47.jpg",
            "DATs_Out/DATs_Out1/Documentation/img48.jpg",
            "DATs_Out/DATs_Out1/Documentation/img49.jpg",
            "DATs_Out/DATs_Out1/Documentation/img50.jpg",
            "DATs_Out/DATs_Out1/Documentation/img51.jpg",
            "DATs_Out/DATs_Out1/Documentation/img52.jpg",
            "DATs_Out/DATs_Out1/Documentation/img53.jpg",
            "DATs_Out/DATs_Out1/Documentation/img54.jpg",
            "DATs_Out/DATs_Out1/Documentation/img55.jpg",
            "DATs_Out/DATs_Out1/Documentation/img56.jpg",
            "DATs_Out/DATs_Out1/Documentation/img57.jpg",
            "DATs_Out/DATs_Out1/Documentation/img58.jpg",
            "DATs_Out/DATs_Out1/Documentation/img59.jpg",
            "DATs_Out/DATs_Out1/Documentation/img60.jpg",
            "DATs_Out/DATs_Out1/Documentation/img61.jpg",
            "DATs_Out/DATs_Out1/Documentation/img62.jpg",
            "DATs_Out/DATs_Out1/Documentation/img63.jpg",
            "DATs_Out/DATs_Out1/Documentation/img64.jpg",
            "DATs_Out/DATs_Out1/Documentation/img65.jpg",
            "DATs_Out/DATs_Out1/Documentation/img66.jpg",
            "DATs_Out/DATs_Out1/Documentation/img67.jpg",
            "DATs_Out/DATs_Out1/Documentation/img68.jpg",
            "DATs_Out/DATs_Out1/Documentation/img69.jpg",
            "DATs_Out/DATs_Out1/Documentation/img70.jpg"
        ] 
    },

    "dats_out2": {
        parentProgram: "DATS_OUT",
        title: "DATs_Out2 — TU'TUR'ANG'RING'<br>060626",  
        date: "June 06, 2026",
        location: "KROMA 1984 Madahuis, Denpasar",
        manifesto: "Dats x Goof.house <br><br> HUE <br> GRAUNG <br> BADSOJU <br> BAZOOKA <br> FUNTIME <br> DISCOTIT <br> ALLAM <br><br> Experiments with irregular frequency sound systems and the realization of visual data directly in physical locations. <br><br> Lighting and projection mapping by MEAI STUDIO",
        media: [
            "DATs_Out/DATs_Out2/Documentation/img1.jpg",
            "DATs_Out/DATs_Out2/Documentation/img2.jpg",
            "DATs_Out/DATs_Out2/Documentation/img3.jpg",
            "DATs_Out/DATs_Out2/Documentation/img4.jpg",
            "DATs_Out/DATs_Out2/Documentation/img5.jpg",
            "DATs_Out/DATs_Out2/Documentation/img6.jpg",
            "DATs_Out/DATs_Out2/Documentation/img7.jpg",
            "DATs_Out/DATs_Out2/Documentation/img8.jpg",
            "DATs_Out/DATs_Out2/Documentation/img9.jpg",
            "DATs_Out/DATs_Out2/Documentation/img10.jpg",
            "DATs_Out/DATs_Out2/Documentation/img11.jpg",
            "DATs_Out/DATs_Out2/Documentation/img12.jpg",
            "DATs_Out/DATs_Out2/Documentation/img13.jpg",
            "DATs_Out/DATs_Out2/Documentation/img14.jpg",
            "DATs_Out/DATs_Out2/Documentation/img15.jpg",
            "DATs_Out/DATs_Out2/Documentation/img16.jpg",
            "DATs_Out/DATs_Out2/Documentation/img17.jpg",
            "DATs_Out/DATs_Out2/Documentation/img18.jpg",
            "DATs_Out/DATs_Out2/Documentation/img19.jpg",
            "DATs_Out/DATs_Out2/Documentation/img20.jpg",
            "DATs_Out/DATs_Out2/Documentation/img21.jpg",
            "DATs_Out/DATs_Out2/Documentation/img22.jpg",
            "DATs_Out/DATs_Out2/Documentation/img23.jpg",
            "DATs_Out/DATs_Out2/Documentation/img24.jpg",
            "DATs_Out/DATs_Out2/Documentation/img25.jpg",
            "DATs_Out/DATs_Out2/Documentation/img26.jpg",
            "DATs_Out/DATs_Out2/Documentation/img27.jpg"
        ],
        link: "https://datspace.club/internet-art/event/dats_out/dats_out2/"
    },

    "dats_out3": {
        parentProgram: "DATS_OUT",
        title: "DATs_Out3 — The Voyager AV performance <br>130626",  
        date: "June 13, 2026",
        location: "Nuanu Creative City, Tabanan",
        manifesto: "AV performance By Dats x Balimotion <br><br> HUE <br> GRAUNG <br> LIEV <br> LOUIS M X METHCLASS <br> BADSOJU <br><br> Experiments with irregular frequency sound systems and the realization of visual data directly inside the dome.",
        media: ["DATs_Out/DATs_Out3/Documentation/img1.jpg",
                "DATs_Out/DATs_Out3/Documentation/img2.jpg",
                "DATs_Out/DATs_Out3/Documentation/img3.jpg",
                "DATs_Out/DATs_Out3/Documentation/img4.jpg",
                "DATs_Out/DATs_Out3/Documentation/img5.jpg",
                "DATs_Out/DATs_Out3/Documentation/img6.jpg",
                "DATs_Out/DATs_Out3/Documentation/img7.jpg",
                "DATs_Out/DATs_Out3/Documentation/img8.jpg",
                "DATs_Out/DATs_Out3/Documentation/img9.jpg",
                "DATs_Out/DATs_Out3/Documentation/img10.jpg",
                "DATs_Out/DATs_Out3/Documentation/img11.jpg",
                "DATs_Out/DATs_Out3/Documentation/img12.jpg",
                "DATs_Out/DATs_Out3/Documentation/img13.jpg",
                "DATs_Out/DATs_Out3/Documentation/img14.jpg",
                "DATs_Out/DATs_Out3/Documentation/img15.jpg",
                "DATs_Out/DATs_Out3/Documentation/img16.jpg",
                "DATs_Out/DATs_Out3/Documentation/img17.jpg",
                "DATs_Out/DATs_Out3/Documentation/img18.jpg",
                "DATs_Out/DATs_Out3/Documentation/img19.jpg",
                "DATs_Out/DATs_Out3/Documentation/img20.jpg",
                "DATs_Out/DATs_Out3/Documentation/img21.jpg",
                "DATs_Out/DATs_Out3/Documentation/img22.jpg",
                "DATs_Out/DATs_Out3/Documentation/img23.jpg",
                "DATs_Out/DATs_Out3/Documentation/img24.jpg",
                "DATs_Out/DATs_Out3/Documentation/img25.jpg",
                "DATs_Out/DATs_Out3/Documentation/img26.jpg",
                "DATs_Out/DATs_Out3/Documentation/img27.jpg",
                "DATs_Out/DATs_Out3/Documentation/img28.jpg",
                "DATs_Out/DATs_Out3/Documentation/img29.jpg",
                "DATs_Out/DATs_Out3/Documentation/img30.jpg",
                "DATs_Out/DATs_Out3/Documentation/img31.jpg",
                "DATs_Out/DATs_Out3/Documentation/img32.jpg",
                "DATs_Out/DATs_Out3/Documentation/img33.jpg",
                "DATs_Out/DATs_Out3/Documentation/img34.jpg",
                "DATs_Out/DATs_Out3/Documentation/img35.jpg",
                "DATs_Out/DATs_Out3/Documentation/img36.jpg",
                "DATs_Out/DATs_Out3/Documentation/img37.jpg",
                "DATs_Out/DATs_Out3/Documentation/img38.jpg",
                "DATs_Out/DATs_Out3/Documentation/img39.jpg",
                "DATs_Out/DATs_Out3/Documentation/img40.jpg",
                "DATs_Out/DATs_Out3/Documentation/img41.jpg",
                "DATs_Out/DATs_Out3/Documentation/img42.jpg",
                "DATs_Out/DATs_Out3/Documentation/img43.jpg",
                "DATs_Out/DATs_Out3/Documentation/img44.jpg",
                "DATs_Out/DATs_Out3/Documentation/img45.jpg",
                "DATs_Out/DATs_Out3/Documentation/img46.jpg",
                "DATs_Out/DATs_Out3/Documentation/img47.jpg",
                "DATs_Out/DATs_Out3/Documentation/img48.jpg",
                "DATs_Out/DATs_Out3/Documentation/img49.jpg",
                "DATs_Out/DATs_Out3/Documentation/img50.jpg",
                "DATs_Out/DATs_Out3/Documentation/img51.jpg",
                "DATs_Out/DATs_Out3/Documentation/img52.jpg",
                "DATs_Out/DATs_Out3/Documentation/img53.jpg",
                "DATs_Out/DATs_Out3/Documentation/img54.jpg",
                "DATs_Out/DATs_Out3/Documentation/img55.jpg",
                "DATs_Out/DATs_Out3/Documentation/img56.jpg"
            ]
    },

    "dats_out4": {
        parentProgram: "DATS_OUT",
        title: "DATs_Out4 — BYOB 220826",
        date: "August 22, 2026",
        location: "Imadji Coffee at The Keranjang Bali, Denpasar",
        manifesto: "DATs_Out4 was born from the collaboration with Imadji Coffee, desire to step outside the safe room and ignite the city in its rawest form. <br><br>For one night, an outdoor space in Denpasar was hacked into a projection field, no stage, no hierarchy. <br><br>Everyone arrived carrying their own projector, colliding visuals, light, and ideas directly into space. The format adopted the BYOB (Bring Your Own Beamer) concept a collective exhibition practice initiated by Rafaël Rozendaal where large scale exhibitions can emerge from the courage to share tools and territory.",
        media: Array.from({ length: 31 }, (_, i) => `DATs_Out/DATs_Out4/documentation/${i + 1}.webp`)
    },

    "dats_to001": {
        parentProgram: "DATS_TO",
        title: "DATs_To001 — Visual Talks <br>040426",
        date: "April 4, 2026",
        location: "MEAI Studio",
        manifesto: "A visual artist meeting space to share work, processes, and ideas through artist talks, work reviews, and open discussions.",
        media: [
            "DATs_To/DATs_To001/Documentation/img1.jpg",
            "DATs_To/DATs_To001/Documentation/img2.jpg",
            "DATs_To/DATs_To001/Documentation/img3.jpg",
            "DATs_To/DATs_To001/Documentation/img4.jpg",
            "DATs_To/DATs_To001/Documentation/img5.jpg",
            "DATs_To/DATs_To001/Documentation/img6.jpg",
            "DATs_To/DATs_To001/Documentation/img7.jpg",
            "DATs_To/DATs_To001/Documentation/img8.jpg"
        ]
    },
    "dats_to002": {
        parentProgram: "DATS_TO",
        title: "DATs_To002 — Touchdesigner Workshop <br>040426",
        date: "September 6, 2026",
        location: "At06, Canggu",
        manifesto: "A touchdesigner workshop to share work, processes, and ideas through basic CHOPs and TOPs by Divabhwn.",
        media: [
            "DATs_To/DATs_To002/Documentation/img1.jpg",
            "DATs_To/DATs_To002/Documentation/img2.jpg",
            "DATs_To/DATs_To002/Documentation/img3.jpg",
            "DATs_To/DATs_To002/Documentation/img4.jpg",
            "DATs_To/DATs_To002/Documentation/img5.jpg",
            "DATs_To/DATs_To002/Documentation/img6.jpg",
            "DATs_To/DATs_To002/Documentation/img7.jpg",
            "DATs_To/DATs_To002/Documentation/img8.jpg",
            "DATs_To/DATs_To002/Documentation/img9.jpg",
            "DATs_To/DATs_To002/Documentation/img10.jpg",
            "DATs_To/DATs_To002/Documentation/img11.jpg",
            "DATs_To/DATs_To002/Documentation/img12.jpg",
            "DATs_To/DATs_To002/Documentation/img13.jpg",
            "DATs_To/DATs_To002/Documentation/img14.jpg",
            "DATs_To/DATs_To002/Documentation/img15.jpg",
            "DATs_To/DATs_To002/Documentation/img16.jpg",
            "DATs_To/DATs_To002/Documentation/img17.jpg",
            "DATs_To/DATs_To002/Documentation/img18.jpg",
            "DATs_To/DATs_To002/Documentation/img19.jpg",
            "DATs_To/DATs_To002/Documentation/img20.jpg",
            "DATs_To/DATs_To002/Documentation/img21.jpg",
            "DATs_To/DATs_To002/Documentation/img22.jpg",
            "DATs_To/DATs_To002/Documentation/img23.jpg",
            "DATs_To/DATs_To002/Documentation/img24.jpg"
        ]
    }
};

/* ======================================================== */
/* 2. CANVAS SETUP & CORE STATE MANAGEMENT                  */
/* ======================================================== */
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

/* Resolusi kanvas selalu = ukuran layar × devicePixelRatio.
   Di iPhone ukuran layar bisa berubah tanpa event "resize" (toolbar Safari
   muncul/hilang, kembali dari tab lain, zoom teks), jadi draw() juga
   mengecek setiap frame lewat canvasNeedsResize(). */
let canvasDpr = 0, canvasCssW = 0, canvasCssH = 0;

function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    canvasDpr = dpr; canvasCssW = w; canvasCssH = h;
}

function canvasNeedsResize() {
    return canvasCssW !== window.innerWidth
        || canvasCssH !== window.innerHeight
        || canvasDpr !== (window.devicePixelRatio || 1);
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("orientationchange", resizeCanvas);
window.addEventListener("pageshow", resizeCanvas);
if (window.visualViewport) window.visualViewport.addEventListener("resize", resizeCanvas);
resizeCanvas();

/* Pola dither 2x2 (checker putih-hitam) untuk kotak glitch saat transisi */
function makeDitherPattern() {
    const tile = document.createElement("canvas");
    tile.width = 2;
    tile.height = 2;
    const t = tile.getContext("2d");
    t.fillStyle = "white";
    t.fillRect(0, 0, 1, 1);
    t.fillRect(1, 1, 1, 1);
    return ctx.createPattern(tile, "repeat");
}

const DITHER_PATTERN = makeDitherPattern();

let dragging = false;
let glitchFrames = 0;
let frequency = 300;
let volume = 0.05;
let currentTab = "HOME";
let showTitle = true;
let homeExpanded = false;
let currentActiveDocId = null;

const tabs = document.querySelectorAll(".tab");
const content = document.getElementById("content");
const internetArtTab = document.getElementById("internetArtTab");
const programBack = document.getElementById("programBack");

/* Halaman detail yang punya tombol BACK */
const PROGRAM_DETAIL_TABS = ["DATS_IN", "DATS_OUT", "DATS_TO"];
const INTERNET_ART_DETAIL_TABS = ["COLLABORATION"];

function isDetailPage() {
    return !!currentActiveDocId
        || PROGRAM_DETAIL_TABS.includes(currentTab)
        || INTERNET_ART_DETAIL_TABS.includes(currentTab);
}

/* Tombol BACK hanya tampil di halaman detail */
function updateProgramBack() {
    const show = isDetailPage();
    if (programBack) programBack.hidden = !show;
    document.body.classList.toggle("has-back", show);
}

/* Satu fungsi kembali, dipakai tombol BACK dan tombol × di jendela */
function goBack() {
    if (currentActiveDocId) {
        returnToSubProgram(DOCUMENTATION_ARCHIVE[currentActiveDocId].parentProgram);
    } else if (INTERNET_ART_DETAIL_TABS.includes(currentTab)) {
        switchInternetArtSubTab("INTERNET-ART");
    } else if (PROGRAM_DETAIL_TABS.includes(currentTab)) {
        returnToProgram();
    } else if (currentTab === "HOME") {
        /* Tutup jendela README → kembali ke tampilan awal HOME */
        content.className = "content";
        updateContent();
        glitchFrames = 10;
        triggerSound();
    } else {
        /* Jendela halaman utama (AGENDA, INTERNET ART, PROGRAM) ditutup → ke HOME */
        const homeTab = [...tabs].find(t => t.innerText.trim() === "HOME");
        if (homeTab) homeTab.click();
    }
}

if (programBack) programBack.addEventListener("click", goBack);

/* Tombol × di title bar jendela (dibuat lewat ::before di CSS tema retro) */
function isOnWindowClose(e) {
    const el = e.target;
    if (el !== content && !el.classList.contains("program-menu")) return false;

    const bar = getComputedStyle(el, "::before");
    if (!bar.content || bar.content === "none") return false;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - el.clientLeft;
    const y = e.clientY - rect.top - el.clientTop;
    const barHeight = parseFloat(bar.height) || 24;

    /* × adalah tombol paling kanan pada title bar (±24px) */
    return y >= 0 && y <= barHeight && x >= el.clientWidth - 24 && x <= el.clientWidth;
}

content.addEventListener("click", (e) => {
    if (isOnWindowClose(e)) goBack();
});

content.addEventListener("mousemove", (e) => {
    e.target.style.cursor = isOnWindowClose(e) ? "pointer" : "";
});

tabs.forEach(tab => { 
    tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active")); 

        if (internetArtTab) {
            internetArtTab.classList.remove("active"); 
        }

        tab.classList.add("active"); 
        currentTab = tab.innerText; 

        showTitle = true; 
        homeExpanded = false; 
        currentActiveDocId = null;
        content.className = "content"; 

        updateContent(); 
        glitchFrames = 15; 
        triggerSound(); 
    }); 
});

if (internetArtTab) {
    internetArtTab.addEventListener("click", (e) => {
        e.preventDefault();

        tabs.forEach(t => t.classList.remove("active"));
        internetArtTab.classList.add("active");
        
        currentTab = "INTERNET-ART";
        showTitle = false;
        homeExpanded = false;
        currentActiveDocId = null;
        content.className = "content";

        updateContent();
        glitchFrames = 15;
        triggerSound();
    });
}

/* SUB ROUTER NAVIGATION FOR SPA EXTENSION */
function switchInternetArtSubTab(subTabState) {
    currentTab = subTabState;
    currentActiveDocId = null;
    showTitle = false;
    content.className = "content";

    updateContent();

    glitchFrames = 15;
    triggerSound();
}

/* ======================================================== */
/* 3. DYNAMIC CONTENT RENDERING CONTROLLER (SPA ENGINE)     */
/* ======================================================== */
function updateContent() {
if (currentTab === "HOME") {
        homeExpanded = false;
        showTitle = true;

        content.innerHTML = `<span id="homeTrigger" class="clickable">//WHAT IS DATSPACE</span>`;

        const trigger = document.getElementById("homeTrigger");

        if (trigger) {
            trigger.onclick = () => {
                if (homeExpanded) return;

                homeExpanded = true;
                showTitle = false;

                /* Motion graphic (desktop + HP). Jika animasi dimatikan pengguna: teks README. */
                if (canPlayWhatIsMotion()) openWhatIsMotion();
                else showHomeReadme();
            };
        }
    }
    if (currentTab === "INTERNET-ART") {
        showTitle = false;
        content.classList.add("content-event");

        let cardsHTML = "";

        ARCHIVE_PROJECTS.forEach(project => {
            cardsHTML += `
                <div class="card">
                    <a href="${project.link}">
                        <h2>
                            ${project.title}<br>
                            <span style="font-size:14px; opacity:0.6; display:inline-block; margin-top:5px;">by ${project.artist}</span>
                        </h2>
                        <p>${project.desc}</p>
                    </a>
                </div>
            `;
        });

        content.innerHTML = `
        <div class="container">
            <div class="title-row">
                <div class="title">INTERNET ART ARCHIVE</div>
                <div class="collaboration">
                    <span onclick="switchInternetArtSubTab('COLLABORATION')">COLLABORATION EDITION</span>
                </div>
            </div>

            <div class="description-text">
                Internet art is art that is made on and for the internet, also known as net art. 
                It encompasses various sub-genres of computer-based art including browser art and software art.
            </div>

            <div class="grid" id="projectGrid">${cardsHTML}</div>
        </div>
        `;
    }

    if (currentTab === "COLLABORATION") {
        showTitle = false;
        content.classList.add("content-event");

        let collabCardsHTML = "";

        COLLABORATION_PROJECTS.forEach(project => {
            collabCardsHTML += `
                <div class="card">
                    <a href="${project.link}">
                        <h2>
                            ${project.title}<br>
                            <span style="font-size:14px; opacity:0.6; display:inline-block; margin-top:5px;">by ${project.artist}</span>
                        </h2>
                        <p>${project.desc}</p>
                    </a>
                </div>
            `;
        });

        content.innerHTML = `
        <div class="container">
            <div class="title-row">
                <div class="title">INTERNET ART COLLABORATION ARCHIVE</div>
            </div>

            <div class="description-text">
                A curated space where internet art intersects with distinct creative visions. 
                This archive documents digital experiments and co-creations alongside artists, musicians, 
                brands, and cultural tastemakers who share a sharp sense of character, identity, and exceptional aesthetic taste.
            </div>

            <div class="grid" id="collabProjectGrid">${collabCardsHTML}</div>
        </div>
        `;
    }

        if (currentTab === "AGENDA") {
        showTitle = false;
        content.classList.add("content-event");

        const detailsHTML = EVENT_DATA.details.join("<br>");

        content.innerHTML = `
        <div class="event-wrap">

            <div class="event-left">
                <img class="event-flyer" src="${EVENT_DATA.flyerImage}" alt="Agenda Flyer">

                <div class="event-description">
                    ${EVENT_DATA.description}
                </div>
            </div>

            <div class="event-info">
                <div class="event-title">${EVENT_DATA.title}</div>
                ${detailsHTML}
                <br><br>
                ${EVENT_DATA.footerNote}

                <div style="margin-top:30px;">
                    <a href="${EVENT_DATA.ticketLink}" target="_blank" class="clickable" style="font-weight:bold;">
                        // TENTANG OPEN CALL
                    </a>
                    <br><br>
                    <a href="${EVENT_DATA.registrationLink}" target="_blank" class="clickable" style="font-weight:bold;">
                        // LINK TEMPLATE KARYA
                    </a>
                </div>
            </div>
        </div>
        `;
    }

    if (currentTab === "LOCATION") {
        showTitle = true;

        content.innerHTML = `
        <a href="https://maps.app.goo.gl/e7eK7yZ6L4t8fkuk7" target="_blank">
        Jalan Gatsu Timur No.88X, Denpasar, Bali, Indonesia
        </a>
        `;
    }

    if (currentTab === "PROGRAM") {
        showTitle = true;

        content.innerHTML = `
            <div class="program-menu">
                <span class="program-item" onclick="switchSubProgram('DATS_IN')">// DATs_In</span>
                <span class="program-item" onclick="switchSubProgram('DATS_OUT')">// DATs_Out</span>
                <span class="program-item" onclick="switchSubProgram('DATS_TO')">// DATs_To</span>
            </div>
        `;
    }

    if (currentTab === "DATS_IN") {
        showTitle = false;
        content.classList.add("content-event");

        content.innerHTML = `
            <div class="sub-prog-wrap">

                <div class="sub-prog-hero">
                    <h1 class="sub-prog-title">DATs_In</h1>
                    <div class="sub-prog-subtitle">INTERNAL TRANSMISSION PROTOCOL</div>

                    <div class="sub-prog-manifesto">
                        DATs_In is the internal program hosted inside MEAI Studio.
                        <br><br>
                        It operates as a controlled laboratory for experimentation,
                        rehearsal, research, workshops, and intimate showings.Within this enclosed space, audiovisual systems are tested,
                        ideas are refined, and practices are developed
                        before expanding outward.
                        <br><br>
                        DATs_In is the incubation zone.
                    </div>
                </div>

                <div class="sub-prog-events">
                    <h2>Sessions</h2>
                    <div class="sub-prog-list">
                        <span class="sub-prog-link" onclick="viewDocumentation('dats_in1')">DATs_In1 — Live Code'MAS Music 081226</span>
                    </div>
                </div>
            </div>
        `;
    }

    if (currentTab === "DATS_OUT") {
        showTitle = false;
        content.classList.add("content-event");

        content.innerHTML = `
            <div class="sub-prog-wrap">

                <div class="sub-prog-hero">
                    <h1 class="sub-prog-title">DATs_Out</h1>
                    <div class="sub-prog-subtitle">FIELD ACTIVATION PROTOCOL</div>

                    <div class="sub-prog-manifesto">
                        DATs_Out expands beyond the studio walls.
                        <br><br>
                        It activates public space, outdoor environments,
                        and unexpected locations through projection,
                        light systems, and audiovisual experiments.
                        <br><br>
                        DATs_Out is the showcase zone.
                    </div>
                </div>

                <div class="sub-prog-events">
                    <h2>Activations</h2>

                    <div class="sub-prog-list">
                        <span class="sub-prog-link" onclick="viewDocumentation('dats_out1')">DATs_Out1 — BYOB 140226</span>
                        <span class="sub-prog-link" onclick="viewDocumentation('dats_out2')">DATs_Out2 — TU'TUR'ANG'RING' 060626</span>
                        <span class="sub-prog-link" onclick="viewDocumentation('dats_out3')">DATs_Out3 — The Voyager 130626</span>
                        <span class="sub-prog-link" onclick="viewDocumentation('dats_out4')">DATs_Out4 — BYOB 220826</span>
                    </div>
                </div>
            </div>
        `;
    }

    if (currentTab === "DATS_TO") {
        showTitle = false;
        content.classList.add("content-event");

        content.innerHTML = `
            <div class="sub-prog-wrap">

                <div class="sub-prog-hero">
                    <h1 class="sub-prog-title">DATs_To</h1>
                    <div class="sub-prog-subtitle">SOURCE TRANSMISSION PROTOCOL</div>

                    <div class="sub-prog-manifesto">
                        DATs_To is the discussion program hosted inside MEAI Studio.
                        <br><br>
                        It operates as a controlled laboratory for experimentation,
                        research, workshops, and intimate discussion.
                        <br><br>
                        Within this enclosed space, visual talks,
                        ideas are refined, and practices are developed
                        together.
                        <br><br>
                        DATs_To is the discussion zone.
                    </div>
                </div>

                <div class="sub-prog-events">
                    <h2>Activations</h2>

                    <div class="sub-prog-list">
                        <span class="sub-prog-link" onclick="viewDocumentation('dats_to001')">DATs_To001 — Visual Talks</span>
                        <span class="sub-prog-link" onclick="viewDocumentation('dats_to002')">DATs_To002 — Touchdesigner Workshop</span>
                    </div>
                </div>
            </div>
        `;
    }

    if (currentTab === "CONTACT") {
        showTitle = true;

        content.innerHTML = `
        <div style="text-align:center; line-height:1.8;">
            <div><a href="mailto:info@datspace.club">info@datspace.club</a></div>
            <div style="margin-top:10px;"><a href="https://instagram.com/_____dats" target="_blank">ig: @_____dats</a></div>
        </div>
        `;
    }

    if (currentActiveDocId && DOCUMENTATION_ARCHIVE[currentActiveDocId]) {
        renderDocumentationPage(currentActiveDocId);
    }

    /* Judul jendela (title bar tema retro) */
    content.dataset.title = windowPath();

    updateProgramBack();
    playDitherTransition();
}

/* Jalur folder untuk title bar, contoh:
   C:\DATS\AGENDA
   C:\DATS\PROGRAM\DATS_OUT
   C:\DATS\PROGRAM\DATS_OUT\DATS_OUT1
   C:\DATS\INTERNET-ART\COLLABORATION */
function windowPath() {
    const parts = ["C:", "DATS"];

    if (currentActiveDocId && DOCUMENTATION_ARCHIVE[currentActiveDocId]) {
        parts.push("PROGRAM", DOCUMENTATION_ARCHIVE[currentActiveDocId].parentProgram, currentActiveDocId.toUpperCase());
    } else if (PROGRAM_DETAIL_TABS.includes(currentTab)) {
        parts.push("PROGRAM", currentTab);
    } else if (INTERNET_ART_DETAIL_TABS.includes(currentTab)) {
        parts.push("INTERNET-ART", currentTab);
    } else {
        parts.push(currentTab);
    }

    return parts.join("\\");
}

/* Putar ulang animasi dither (CSS: dither-in) setiap konten berganti */
function playDitherTransition() {
    content.style.animation = "none";
    void content.offsetWidth;
    content.style.animation = "";
}

/* ======================================================== */
/* 4. SUB-ROUTING & UNIVERSAL DOCS CONTROLLERS              */
/* ======================================================== */
function switchSubProgram(subState) {
    currentTab = subState;
    currentActiveDocId = null;
    showTitle = false;
    content.className = "content";

    updateContent();

    glitchFrames = 15;
    triggerSound();
}

/* Navigasi dari tombol 88x31 */
function setActiveTab(name) {
    tabs.forEach(t => t.classList.toggle("active", t.innerText.trim() === name));
    if (internetArtTab) internetArtTab.classList.toggle("active", name === "INTERNET-ART");
}

function openButton(i) {
    const btn = STRIP_BUTTONS[i];
    if (!btn) return;

    const topTab = [...tabs].find(t => t.innerText.trim() === btn.go);
    if (topTab) {
        topTab.click();
        return;
    }

    if (btn.doc) {
        setActiveTab("PROGRAM");
        currentTab = DOCUMENTATION_ARCHIVE[btn.doc].parentProgram;
        viewDocumentation(btn.doc);
        return;
    }

    if (["DATS_IN", "DATS_OUT", "DATS_TO"].includes(btn.go)) {
        setActiveTab("PROGRAM");
        switchSubProgram(btn.go);
    } else {
        setActiveTab("INTERNET-ART");
        switchInternetArtSubTab(btn.go);
    }
}

/* Strip tombol 88x31 berjalan di bawah layar (tampil di semua halaman) */
function buildButtonStrip() {
    STRIP_BUTTONS = collectStripButtons();
    const items = STRIP_BUTTONS.map(buttonHTML).join("");
    const strip = document.createElement("div");
    strip.className = "btn-strip";
    /* Isi digandakan supaya loop marquee mulus */
    strip.innerHTML = `<div class="btn-strip-track">${items}${items}</div>`;
    /* Kecepatan tetap konstan walau jumlah tombol bertambah */
    strip.firstElementChild.style.animationDuration = (STRIP_BUTTONS.length * 2.6) + "s";
    document.body.appendChild(strip);
}

function returnToProgram() {
    currentTab = "PROGRAM";
    currentActiveDocId = null;
    showTitle = true;
    content.className = "content";

    updateContent();

    glitchFrames = 10;
    triggerSound();
}

function viewDocumentation(docId) {
    currentActiveDocId = docId;
    showTitle = false;
    content.className = "content";

    updateContent();

    glitchFrames = 15;
    triggerSound();
}

function returnToSubProgram(parentProgramState) {
    currentActiveDocId = null;
    currentTab = parentProgramState;
    content.className = "content";

    updateContent();

    glitchFrames = 10;
    triggerSound();
}

function renderDocumentationPage(id) {
    const docData = DOCUMENTATION_ARCHIVE[id];

    content.classList.add("content-event");

    let galleryHTML = "";

    docData.media.forEach((src) => {
        galleryHTML += `
            <div class="doc-media-box">
                <img src="${src}" class="doc-media" alt="Documentation" onclick="openLightbox(this)">
            </div>
        `;
    });

    content.innerHTML = `
        <div class="sub-prog-wrap">
            
            <div class="doc-header">
                <h1 class="sub-prog-title">${docData.title}</h1>
                <div class="doc-meta">// TIME: ${docData.date} | LOCATION: ${docData.location}</div>
            </div>

            <div class="sub-prog-manifesto">
                ${docData.manifesto}
            </div>

            <div class="doc-gallery">
                ${galleryHTML}
            </div>
        </div>
    `;
}

let currentGalleryImages = [];
let currentLightboxIndex = 0;

function openLightbox(clickedImgElement) {
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");

    if (!lightbox || !lightboxImg) return;

    // Ambil semua elemen gambar di galeri aktif saat ini
    const activeDocMediaElements = document.querySelectorAll('.doc-media');
    currentGalleryImages = Array.from(activeDocMediaElements).map(el => el.getAttribute('src'));
    
    // Ambil path src mentah dari elemen yang diklik agar cocok dengan format di array
    const clickedSrc = clickedImgElement.getAttribute('src');
    
    // Cari posisi index gambar yang tepat
    currentLightboxIndex = currentGalleryImages.indexOf(clickedSrc);
    if (currentLightboxIndex === -1) currentLightboxIndex = 0;

    lightboxImg.src = currentGalleryImages[currentLightboxIndex];
    lightbox.style.display = "flex";

    setTimeout(() => {
        lightbox.style.opacity = "1";
    }, 10);
}

function closeLightbox() {
    const lightbox = document.getElementById("lightbox");
    if (!lightbox) return;

    lightbox.style.opacity = "0";
    setTimeout(() => {
        lightbox.style.display = "none";
    }, 300);
}

function nextLightboxImage(e) {
    if (e) e.stopPropagation();
    if (currentGalleryImages.length === 0) return;
    
    currentLightboxIndex = (currentLightboxIndex + 1) % currentGalleryImages.length;
    const lightboxImg = document.getElementById("lightbox-img");
    if (lightboxImg) lightboxImg.src = currentGalleryImages[currentLightboxIndex];
}

function prevLightboxImage(e) {
    if (e) e.stopPropagation();
    if (currentGalleryImages.length === 0) return;
    
    currentLightboxIndex = (currentLightboxIndex - 1 + currentGalleryImages.length) % currentGalleryImages.length;
    const lightboxImg = document.getElementById("lightbox-img");
    if (lightboxImg) lightboxImg.src = currentGalleryImages[currentLightboxIndex];
}
/* ======================================================== */
/* 5. GENERATIVE CANVAS DRAW ENGINE                         */
/* ======================================================== */
function draw() {
    if (canvasNeedsResize()) resizeCanvas();

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const checkTab = currentTab;
    const isSpecialTab = ["AGENDA", "INTERNET-ART", "COLLABORATION", "DATS_IN", "DATS_OUT", "DATS_TO"].includes(checkTab);

    if (!isSpecialTab && !currentActiveDocId && showTitle) {
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = Math.min(window.innerWidth / 6, 180) + "px Monospace";
        ctx.fillText("DATs", window.innerWidth / 2, window.innerHeight / 2);
    }

    if (dragging) {
        ctx.strokeStyle = "white";
        ctx.lineWidth = 1;

        for (let r = 50; r < Math.min(window.innerWidth, window.innerHeight) / 1.2; r += 40) {
            let offset = Math.sin(Date.now() * 0.002 + r * 0.05) * 20;

            ctx.beginPath();
            ctx.arc(window.innerWidth / 2 + offset, window.innerHeight / 2, r, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    if (glitchFrames > 0) {
        for (let i = 0; i < 120; i++) {
            const roll = Math.random();
            ctx.fillStyle = roll < 0.4 ? DITHER_PATTERN : (roll > 0.7 ? "white" : "black");

            ctx.fillRect(
                Math.random() * window.innerWidth,
                Math.random() * window.innerHeight,
                Math.random() * 400,
                Math.random() * 80
            );
        }

        glitchFrames--;
    }

    requestAnimationFrame(draw);
}

draw();

/* ======================================================== */
/* 6. WEBAUDIO SYNTHESIZER ENGINE                           */
/* ======================================================== */
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let mainOsc = null;
let mainGain = null;

function triggerSound() {
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = "square"; 
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
}

function startContinuousAudio() {
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }

    mainOsc = audioCtx.createOscillator();
    mainGain = audioCtx.createGain();

    const delay = audioCtx.createDelay();
    const feedbackGain = audioCtx.createGain();

    mainOsc.type = "sine";
    mainOsc.frequency.setValueAtTime(frequency, audioCtx.currentTime);

    mainGain.gain.setValueAtTime(volume, audioCtx.currentTime);

    delay.delayTime.value = 0.25;
    feedbackGain.gain.value = 0.3;

    mainOsc.connect(mainGain);
    mainGain.connect(delay);

    delay.connect(feedbackGain);
    feedbackGain.connect(delay);

    delay.connect(audioCtx.destination);
    mainGain.connect(audioCtx.destination);

    mainOsc.start();
}

function stopContinuousAudio() {
    if (mainOsc && mainGain) {
        mainGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
        mainOsc.stop(audioCtx.currentTime + 0.06);
        mainOsc = null;
    }
}

/* ======================================================== */
/* 7. POINTER & GESTURE INTERACTION LISTENERS               */
/* ======================================================== */
canvas.style.touchAction = "none";

function updateAudioPosition(e) {
    frequency = 100 + (e.clientX / window.innerWidth) * 1200;

    let yNorm = 1 - (e.clientY / window.innerHeight);
    volume = Math.pow(yNorm, 2.2) * 0.25; 

    if (dragging && mainOsc && mainGain) {
        mainOsc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
        mainGain.gain.setValueAtTime(volume, audioCtx.currentTime);

        if (Math.random() > 0.88) {
            glitchFrames = 2;
        }
    }
}

canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    glitchFrames = 12;

    updateAudioPosition(e);
    startContinuousAudio();
});

canvas.addEventListener("pointerup", () => {
    dragging = false;
    stopContinuousAudio();
});

canvas.addEventListener("pointerleave", () => {
    dragging = false;
    stopContinuousAudio();
});

canvas.addEventListener("pointermove", (e) => {
    updateAudioPosition(e);
});

/* ======================================================== */
/* 8. MOBILE ZOOM LOCK PROTECTION                           */
/* ======================================================== */
document.addEventListener("touchstart", (e) => {
    if (e.touches.length > 1) {
        e.preventDefault();
    }
}, { passive: false });

let lastTouchEnd = 0;

document.addEventListener("touchend", (e) => {
    const now = Date.now();

    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }

    lastTouchEnd = now;
}, { passive: false });

document.addEventListener("DOMContentLoaded", () => {
    buildButtonStrip();
    fetchEventDataFromSheet();
    updateContent();
});

draw();

/* ======================================================== */
/* 9. WHAT IS DATSPACE — MOTION GRAPHIC (desktop + HP)      */
/* ======================================================== */
/* //WHAT IS DATSPACE membuka jendela
   C:\DATS\WHAT_IS.EXE berisi motion graphic 1-bit:
   gaya ticker / specimen huruf mono: DATs raksasa,
   tabel kunci → nilai, deskripsi README per paragraf
   (WHAT / WHO / HOW / WHY), cuplikan foto kegiatan (ACTIVITY),
   cuplikan karya (INTERNET ART), indeks DATSPACE yang zoom out,
   lalu datspace.club.
   Isinya diambil dari data situs ini sendiri: README,
   DOCUMENTATION_ARCHIVE (foto kegiatan),
   ARCHIVE_PROJECTS + COLLABORATION_PROJECTS (karya;
   tangkapan layar di thumbs/<nama-karya>.jpg).
   Layar lebar: kanvas 16:9. HP (≤768px): jendela sama ukurannya
   dengan jendela README, tata letak tiap adegan disesuaikan. Jika pengguna mematikan animasi
   (prefers-reduced-motion): tampil teks README.            */

const HOME_README_HTML = `
    DATs (Data Space) is a creative exploration space under Meai Studio,
    born from the need for a playground and a testing ground.
    At DATs, data, sound, and light are deconstructed, played with,
    and reassembled into works that are constantly in motion.
    <br><br>
    This space becomes a meeting point where visual artists,
    experimental audio practitioners, and audiovisual creators
    come together within one ecosystem.
    <br><br>
    The process at DATs is closely tied to experimentation,
    trial and error, and noise as an essential part of artistic practice.
    <br><br>
    Through visual mapping and audiovisual performances,
    DATs encourages the emergence of new visual languages
    while building an alternative creative ecosystem in Bali.
`;

const WI = {
    W: 960, H: 540, port: false,
    cv: null, ctx: null, off: null, octx: null,
    k: 1, raf: 0, last: 0,
    t: 0, scene: 0, playing: true, ended: false, sound: true,
    pat: [], patK: [], opat: [], ui: null, rows: null, rowsPort: null
};

function canPlayWhatIsMotion() {
    return !!window.matchMedia
        && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        && !!document.createElement("canvas").getContext;
}

function showHomeReadme() {
    stopWhatIsMotion();
    content.className = "content home-desc";
    playDitherTransition();
    content.innerHTML = HOME_README_HTML;
}

/* ---------- pola dither (Bayer 4x4, 17 tingkat) ---------- */
function wiMakePatterns(c, color = "#fff") {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const out = [];
    for (let lv = 0; lv <= 16; lv++) {
        const tile = document.createElement("canvas");
        tile.width = 4; tile.height = 4;
        const t = tile.getContext("2d");
        t.fillStyle = color;
        for (let i = 0; i < 16; i++) if (m[i] < lv) t.fillRect(i % 4, (i / 4) | 0, 1, 1);
        out.push(c.createPattern(tile, "repeat"));
    }
    return out;
}

/* ---------- helper gambar ---------- */
/* Huruf kanvas = huruf situs (body), supaya di iPhone/Android sama dengan teks HTML */
let WI_FONT = "Consolas, monospace";
const wiFont = (size, bold) => `${bold ? "bold " : ""}${size}px ${WI_FONT}`;
const wiClamp = (v) => Math.max(0, Math.min(1, v));
const wiEase = (v) => 1 - Math.pow(1 - wiClamp(v), 3);
/* muncul/hilang bertahap 25-50-75-100% seperti animasi dither situs */
const wiStep = (v) => Math.floor(wiClamp(v) * 4 + 1e-6) / 4;

function wiText(c, s, x, y, size, o = {}) {
    c.font = wiFont(size, o.bold);
    c.fillStyle = o.color || "#fff";
    c.textAlign = o.align || "left";
    c.textBaseline = o.base || "middle";
    c.fillText(s, x, y);
}

/* teks diketik; posisi dihitung dari teks utuh supaya tidak bergeser */
function wiType(c, s, t, start, x, y, size, o = {}) {
    if (t < start) return;
    const n = Math.floor((t - start) * (o.cps || 32));
    let shown = s.slice(0, n);
    if (n < s.length || (o.cursor && Math.floor(t * 2) % 2 === 0)) shown += "_";
    c.font = wiFont(size, o.bold);
    let left = x;
    if (o.align === "center") left = x - c.measureText(s).width / 2;
    wiText(c, shown, left, y, size, { ...o, align: "left" });
}

/* gambar sesuatu dengan "transparansi" 1-bit (mask dither) */
function wiLayer(level, fn) {
    if (level <= 0) return;
    if (level >= 1) { fn(WI.ctx); return; }
    const o = WI.octx;
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.clearRect(0, 0, WI.off.width, WI.off.height);
    o.setTransform(WI.k, 0, 0, WI.k, 0, 0);
    fn(o);
    o.globalCompositeOperation = "destination-in";
    o.fillStyle = WI.opat[Math.round(level * 16)];
    o.fillRect(0, 0, WI.W, WI.H);
    o.globalCompositeOperation = "source-over";
    const c = WI.ctx;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(WI.off, 0, 0);
    c.restore();
}

/* ---------- helper tipografi kinetik ---------- */
function wiBgW(c) { c.fillStyle = "#fff"; c.fillRect(0, 0, WI.W, WI.H); }
function wiBgK(c) { c.fillStyle = "#000"; c.fillRect(0, 0, WI.W, WI.H); }

/* satu huruf / kata besar */
function wiK(c, s, x, y, size, color = "#fff", o = {}) {
    c.font = wiFont(size, o.bold !== false);
    c.fillStyle = color;
    c.textAlign = o.align || "center";
    c.textBaseline = "middle";
    if (o.rot) {
        c.save(); c.translate(x, y); c.rotate(o.rot);
        c.fillText(s, 0, 0);
        c.restore();
    } else c.fillText(s, x, y);
}

/* ---------- data tabel (dari isi situs) ---------- */
const WI_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const wiCut = (s, n = 18) => (s.length > n ? s.slice(0, n - 1) + "." : s);

/* teks "berputar" seperti ticker sebelum berhenti di kata aslinya */
function wiScramble(word, t, start, dur = 0.45) {
    if (t < start) return "";
    const settled = Math.floor(wiClamp((t - start) / dur) * word.length);
    let out = word.slice(0, settled);
    for (let i = settled; i < word.length; i++) {
        const r = WI_LETTERS[(Math.random() * 26) | 0];
        out += word[i] === " " || word[i] === "." ? word[i] : word[i] === word[i].toLowerCase() ? r.toLowerCase() : r;
    }
    return out;
}

function wiIndexRows() {
    const p = WI.port;
    const rows = [
        ["DATs:", "DATA SPACE", "(EXPLORATION)"],
        ["UNDER:", "MEAI STUDIO", "(CREATIVE SPACE)"],
        ["DATA:", "DECONSTRUCTED", "(PLAYED WITH)"],
        ["SOUND:", "EXPERIMENTAL", "(AUDIO)"],
        ["LIGHT:", "VISUAL MAPPING", "(PROJECTION)"],
        ["PLAYGROUND:", p ? "TESTING" : "TESTING GROUND", "(TRIAL+ERROR)"],
        ["DATs/IN:", "INCUBATION", "(REHEARSAL)"],
        ["DATs/OUT:", "SHOWCASE", "(PUBLIC SPACE)"],
        ["DATs/TO:", "DISCUSSION", "(VISUAL TALKS)"],
        ["BYOB:", p ? "OWN BEAMER" : "BRING YOUR OWN", "(BEAMER)"],
        ["LIVE/SET:", "GENERATIVE", "(VISUAL)"],
        ["NOISE:", "IS DATA", "(ESSENTIAL)"],
        ["STAGE:", "NONE", "(NO HIERARCHY)"],
        ["FREQUENCY:", "IRREGULAR", "(ALWAYS)"]
    ];
    const works = [
        ...(typeof ARCHIVE_PROJECTS !== "undefined" ? ARCHIVE_PROJECTS : []),
        ...(typeof COLLABORATION_PROJECTS !== "undefined" ? COLLABORATION_PROJECTS : [])
    ];
    works.forEach((w) => rows.push([
        wiCut(cleanText(w.title).toUpperCase() + ":", p ? 15 : 18),
        wiCut(cleanText(w.artist).toUpperCase(), p ? 13 : 17),
        "(INTERNET ART)"
    ]));
    return rows;
}

/* garis tipis atas & bawah, seperti specimen */
function wiRules(c, light) {
    c.fillStyle = light ? WI.patK[5] : WI.pat[5];
    [36, WI.H - 36].forEach((y) => c.fillRect(0, y, WI.W, 1));
}

/* ukuran huruf terbesar yang muat di lebar maxW */
function wiFitSize(c, text, size, maxW) {
    c.font = wiFont(size);
    const w = c.measureText(text).width;
    return w > maxW ? Math.floor((size * maxW) / w) : size;
}

/* ---------- deskripsi (README) sebagai panel ticker ---------- */
const WI_DESC = [
    ["WHAT", "DATs (Data Space) is a creative exploration space under Meai Studio, born from the need for a [playground] and a [testing ground]. At DATs, [data, sound, and light] are deconstructed, played with, and reassembled into works that are constantly in motion."],
    ["WHO", "This space becomes a [meeting point] where [visual artists], [experimental audio practitioners], and [audiovisual creators] come together within one ecosystem."],
    ["HOW", "The process at DATs is closely tied to [experimentation], [trial and error], and [noise] as an essential part of artistic practice."],
    ["WHY", "Through visual mapping and audiovisual performances, DATs encourages the emergence of [new visual languages] while building an [alternative creative ecosystem in Bali]."]
];

/* [kata] = disorot (warna dibalik); dibungkus per kata */
function wiLayoutDesc(text, max) {
    const chars = [];
    let hl = false;
    for (const ch of text) {
        if (ch === "[") hl = true;
        else if (ch === "]") hl = false;
        else chars.push({ ch, hl });
    }
    const words = [];
    let w = [];
    chars.forEach((c) => {
        if (c.ch === " ") { if (w.length) words.push(w); words.push([c]); w = []; }
        else w.push(c);
    });
    if (w.length) words.push(w);
    const lines = [];
    let cur = [];
    words.forEach((wd) => {
        if (wd.length === 1 && wd[0].ch === " ") { if (cur.length) cur.push(wd[0]); return; }
        if (cur.length + wd.length > max) {
            while (cur.length && cur[cur.length - 1].ch === " ") cur.pop();
            lines.push(cur);
            cur = [];
        }
        cur.push(...wd);
    });
    if (cur.length) lines.push(cur);
    return lines;
}

/* ukuran huruf deskripsi: desktop tetap, HP dikecilkan sampai muat di kanvas */
function wiDescFit(c, text, layouts) {
    const W = WI.W, H = WI.H, p = WI.port;
    const cacheKey = `${W}x${H}|${WI_FONT}`;
    if (layouts.fit && layouts.fit.key === cacheKey) return layouts.fit;
    const mx = p ? 30 : 40;
    const keySize = p ? Math.round(Math.min(72, H * 0.11)) : 72;
    const keyY = p ? Math.round(Math.max(80, H * 0.16)) : 100;
    const y0 = p ? Math.round(keyY + keySize * 0.7 + 30) : 190;
    let size = p ? 28 : 30, out;
    for (; size >= 14; size--) {
        c.font = wiFont(size);
        const adv = c.measureText("M").width;
        const lh = Math.round(size * 1.42);
        const max = Math.floor((W - mx * 2) / adv);
        const lines = layouts[max] || (layouts[max] = wiLayoutDesc(text, max));
        out = { key: cacheKey, size, lh, mx, y0, adv, lines, keySize, keyY };
        if (!p || y0 + lines.length * lh <= H - 48) break;
    }
    return (layouts.fit = out);
}

function wiDescScene(key, text, light) {
    const total = text.replace(/[\[\]]/g, "").length;
    const cps = 75;
    const layouts = {};
    return {
        name: key, dur: 0.5 + total / cps + 2.2, light,
        draw(c, t) {
            const p = WI.port;
            light ? wiBgW(c) : wiBgK(c);
            const ink = light ? "#000" : "#fff", paper = light ? "#fff" : "#000";
            wiRules(c, light);
            const L = wiDescFit(c, text, layouts);
            const { size, lh, mx, y0, adv, lines } = L;

            wiK(c, "WHAT IS DATSPACE // README.TXT", 24, 22, p ? 12 : 9, ink, { align: "left", bold: false });
            wiK(c, wiScramble(key, t, 0, 0.35), mx, L.keyY, L.keySize, ink, { align: "left", bold: false });

            const n = Math.floor(Math.max(0, t - 0.5) * cps);
            c.font = wiFont(size);
            c.textAlign = "left";
            c.textBaseline = "middle";
            let gi = 0;
            lines.forEach((line, li) => {
                const y = y0 + li * lh;
                line.forEach((ch, ci) => {
                    if (gi >= n) { gi++; return; }
                    const x = mx + ci * adv;
                    if (ch.hl) { c.fillStyle = ink; c.fillRect(x, y - lh / 2 + 3, adv + 0.6, lh - 6); }
                    c.fillStyle = ch.hl ? paper : ink;
                    const spin = n < total && gi >= n - 5 && ch.ch !== " ";
                    c.fillText(spin ? WI_LETTERS[(Math.random() * 26) | 0] : ch.ch, x, y);
                    gi++;
                });
            });
        }
    };
}

/* ---------- cuplikan kegiatan & internet art ---------- */
/* Foto & tangkapan layar diubah jadi 1-bit (dither Atkinson) supaya
   serasi dengan tema situs. Nama tanpa angka tanggal. */
const WI_ZONE = { DATS_IN: "INCUBATION ZONE", DATS_OUT: "SHOWCASE ZONE", DATS_TO: "DISCUSSION ZONE" };
const wiNoDigits = (s) => s.split(/\s+/).filter((w) => !/\d/.test(w)).join(" ").replace(/[()]/g, "").trim();
const wiFileName = (s, ext) => s.toUpperCase().replace(/[^A-Z]+/g, "_").slice(0, 14).replace(/^_+|_+$/g, "") + ext;

/* Kegiatan: 3 foto per acara (awal, tengah, akhir galeri) */
function wiActivities() {
    if (typeof DOCUMENTATION_ARCHIVE === "undefined") return [];
    return Object.entries(DOCUMENTATION_ARCHIVE).map(([id, d]) => {
        const title = cleanText(d.title);
        const part = title.split(/\s+[—–-]\s+/).slice(1).join(" ") || title;
        const name = wiNoDigits(part).toUpperCase();
        const prog = String(d.parentProgram || "").replace(/^DATS_(\w)(\w*)$/, (_, a, b) => "DATs_" + a + b.toLowerCase());
        const media = d.media || [];
        const srcs = [...new Set([0.15, 0.45, 0.75].map((f) => media[Math.floor(media.length * f)]).filter(Boolean))];
        return { id, name, prog, zone: WI_ZONE[d.parentProgram] || "", srcs, file: wiFileName(name, ".JPG") };
    }).filter((a) => a.srcs.length && a.name);
}

/* Internet Art: tangkapan layar di thumbs/<nama-karya>.jpg
   (bisa diganti per karya lewat  thumb: "path/gambar.jpg"  di datanya) */
function wiThumbSlug(link) {
    try {
        const u = new URL(link, location.href);
        if (u.hostname && u.hostname !== location.hostname && !/datspace\.club$/i.test(u.hostname)) return u.hostname.split(".")[0];
        const seg = u.pathname.split("/").filter(Boolean).pop() || "";
        return seg.replace(/\.html?$/i, "");
    } catch (e) {
        return String(link).split("/").filter(Boolean).pop() || "";
    }
}

function wiNetArt() {
    const list = [
        ...(typeof ARCHIVE_PROJECTS !== "undefined" ? ARCHIVE_PROJECTS : []),
        ...(typeof COLLABORATION_PROJECTS !== "undefined" ? COLLABORATION_PROJECTS : [])
    ];
    return list.map((w) => {
        const title = wiNoDigits(cleanText(w.title)).toUpperCase() || cleanText(w.title).toUpperCase();
        const slug = wiThumbSlug(w.link || "");
        return { title, artist: cleanText(w.artist).toUpperCase(), src: w.thumb || (slug ? `thumbs/${slug}.jpg` : null), file: wiFileName(title, ".HTM") };
    });
}

const WI_ACTS = wiActivities();
const WI_NET = wiNetArt();
const WI_ACT_SLOT = 1.8;
const WI_NET_STEP = 0.34;
const WI_PHOTO = {};
const WI_QUEUE = [];
let wiLoading = 0;

/* muat gambar bergiliran (maks. 3 sekaligus) supaya ringan di HP */
function wiPump() {
    while (wiLoading < 3 && WI_QUEUE.length) {
        const { rec, src } = WI_QUEUE.shift();
        wiLoading++;
        const img = new Image();
        img.decoding = "async";
        const done = () => { wiLoading--; wiPump(); };
        img.onload = () => {
            rec.cv = wiDitherPhoto(img, 480, 320);
            rec.state = rec.cv ? "ok" : "err";
            done();
        };
        img.onerror = () => { rec.state = "err"; done(); };
        const o = typeof window.WI_IMG_OVERRIDE === "object" && window.WI_IMG_OVERRIDE;
        img.src = (o && o[src]) || src;
    }
}

function wiLoadPhoto(src) {
    if (!src) return { state: "err", cv: null };
    if (WI_PHOTO[src]) return WI_PHOTO[src];
    const rec = (WI_PHOTO[src] = { state: "loading", cv: null });
    WI_QUEUE.push({ rec, src });
    wiPump();
    return rec;
}

/* potong 3:2, abu-abu, tarik kontras, lalu dither Atkinson → hitam/putih saja */
function wiDitherPhoto(img, W, H) {
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const x = cv.getContext("2d", { willReadFrequently: true });
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;
    const s = Math.max(W / iw, H / ih);
    x.drawImage(img, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s);
    let d;
    try { d = x.getImageData(0, 0, W, H); } catch (e) { return null; }
    const px = d.data, n = W * H, g = new Float32Array(n), hist = new Uint32Array(256);
    for (let i = 0; i < n; i++) {
        const v = px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114;
        g[i] = v; hist[v | 0]++;
    }
    let lo = 0, hi = 255, acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > n * 0.02) { lo = v; break; } }
    acc = 0;
    for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > n * 0.02) { hi = v; break; } }
    const span = Math.max(1, hi - lo);
    for (let i = 0; i < n; i++) g[i] = Math.max(0, Math.min(255, ((g[i] - lo) / span) * 255));
    const push = (xx, yy, e) => { if (xx >= 0 && xx < W && yy < H) g[yy * W + xx] += e; };
    for (let yy = 0; yy < H; yy++) {
        for (let xx = 0; xx < W; xx++) {
            const i = yy * W + xx, o = g[i], v = o < 128 ? 0 : 255, e = (o - v) / 8;
            g[i] = v;
            push(xx + 1, yy, e); push(xx + 2, yy, e);
            push(xx - 1, yy + 1, e); push(xx, yy + 1, e); push(xx + 1, yy + 1, e);
            push(xx, yy + 2, e);
        }
    }
    for (let i = 0; i < n; i++) {
        const v = g[i] >= 128 ? 255 : 0;
        px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = v;
        px[i * 4 + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    return cv;
}

/* jendela gambar: title bar + gambar 1-bit muncul lewat dither, zoom pelan.
   Jika gambar tidak ada: isi teks (fallback) supaya tetap rapi. */
function wiPhotoWin(c, src, path, x, y, w, h, u, o = {}) {
    const bar = o.bar || 22, fs = o.fs || 12;
    c.fillStyle = "#000";
    c.fillRect(x, y - bar, w, h + bar);
    c.fillStyle = "#fff";
    c.fillRect(x, y - bar, w, bar);
    wiK(c, path, x + 8, y - bar / 2, wiFitSize(c, path, fs, w - (o.noCtrl ? 16 : 70)), "#000", { align: "left", bold: false });
    if (!o.noCtrl) {
        c.strokeStyle = "#000"; c.lineWidth = 1;
        const cs = bar - 11;
        for (let i = 0; i < 3; i++) c.strokeRect(x + w - 8 - (3 - i) * (cs + 4) + 0.5, y - bar + 5.5, cs, cs);
    }
    const rec = wiLoadPhoto(src);
    if (rec.state === "ok") {
        const z = 1 + u * 0.035;
        const sw = rec.cv.width / z, sh = rec.cv.height / z;
        const sx = (rec.cv.width - sw) / 2 + u * 4, sy = (rec.cv.height - sh) / 2;
        wiLayer(wiStep(u / 0.25), (ctx) => {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(rec.cv, sx, sy, sw, sh, x, y, w, h);
        });
    } else if (o.fallback) {
        c.fillStyle = WI.pat[3];
        c.fillRect(x, y, w, h);
        wiK(c, o.fallback, x + w / 2, y + h / 2, wiFitSize(c, o.fallback, Math.round(h * 0.18), w - 24), "#fff", { bold: false });
    } else {
        c.fillStyle = "#fff";
        for (let i = 0; i < 160; i++) c.fillRect(x + Math.random() * (w - 6), y + Math.random() * (h - 6), 4, 4);
        wiK(c, rec.state === "err" ? "NO SIGNAL" : "LOADING", x + w / 2, y + h / 2, 22, "#fff", { bold: false });
    }
    c.strokeStyle = "#fff"; c.lineWidth = 1.5;
    c.strokeRect(x + 0.75, y - bar + 0.75, w - 1.5, h + bar - 1.5);
}

/* bunyi kecil + glitch latar saat ganti item */
function wiTick(key, i) {
    if (WI.tickKey === key + i) return;
    WI.tickKey = key + i;
    if (i > 0) {
        if (typeof glitchFrames !== "undefined") glitchFrames = 3;
        if (WI.sound && typeof triggerSound === "function") triggerSound();
    }
}

const WI_ACTIVITY_SCENE = {
    name: "ACTIVITY", dur: Math.max(1, WI_ACTS.length) * WI_ACT_SLOT,
    draw(c, t) {
        const p = WI.port, W = WI.W, H = WI.H;
        wiBgK(c);
        wiRules(c, false);
        wiK(c, "WHAT IS DATSPACE // ARCHIVE", 24, 22, p ? 12 : 9, "#fff", { align: "left", bold: false });
        if (!WI_ACTS.length) return;
        const i = Math.min(WI_ACTS.length - 1, Math.floor(t / WI_ACT_SLOT));
        const u = t - i * WI_ACT_SLOT;
        const a = WI_ACTS[i];
        /* foto berganti di dalam satu acara */
        const per = WI_ACT_SLOT / a.srcs.length;
        const j = Math.min(a.srcs.length - 1, Math.floor(u / per));
        wiTick("act", i * 10 + j);

        let fx, fy, fw, fh, tx, ty, tw;
        if (p) {
            /* HP: foto di atas, teks di bawah (tinggi teks ± 150) */
            fy = 68;
            fw = W - 60;
            fh = Math.round(fw / 1.5);
            const maxH = H - fy - 210;
            if (fh > maxH) { fh = Math.max(110, maxH); fw = Math.round(fh * 1.5); }
            fx = Math.round((W - fw) / 2);
            tx = 30; tw = W - 60;
            const room = H - 40 - (fy + fh);
            ty = fy + fh + Math.max(44, (room - 150) / 2 + 44);
        } else {
            fx = 420; fy = 92; fw = 510; fh = 340;
            tx = 40; tw = 350; ty = 170;
        }
        wiPhotoWin(c, a.srcs[j], `C:\\DATS\\${a.prog.toUpperCase()}\\${a.file}`, fx, fy, fw, fh, u - j * per);

        wiK(c, a.prog, tx, ty, p ? 46 : 60, "#fff", { align: "left", bold: false });
        const nameSize = wiFitSize(c, a.name, p ? 30 : 34, tw);
        wiK(c, wiScramble(a.name, u, 0.05, 0.4), tx, ty + (p ? 48 : 64), nameSize, "#fff", { align: "left", bold: false });
        wiK(c, "// " + a.zone, tx, ty + (p ? 82 : 108), p ? 17 : 15, "#fff", { align: "left", bold: false });

        /* penanda urutan: kotak kecil per kegiatan, tanpa angka */
        const n = WI_ACTS.length, bw = p ? 16 : 14, gap = 6;
        const by = p ? ty + 104 : fy + fh - 6;
        for (let k = 0; k < n; k++) {
            const xk = tx + k * (bw + gap);
            if (k === i) { c.fillStyle = "#fff"; c.fillRect(xk, by, bw, bw); }
            else { c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.strokeRect(xk + 0.6, by + 0.6, bw - 1.2, bw - 1.2); }
        }
    }
};

/* Internet Art: jendela karya terbuka satu per satu, bertumpuk */
const WI_NETART_SCENE = {
    name: "INTERNET ART", dur: Math.max(1, WI_NET.length) * WI_NET_STEP + 1.4,
    draw(c, t) {
        const p = WI.port, W = WI.W, H = WI.H;
        wiBgK(c);
        wiRules(c, false);
        wiK(c, "WHAT IS DATSPACE // INTERNET ART", 24, 22, p ? 12 : 9, "#fff", { align: "left", bold: false });
        const n = WI_NET.length;
        if (!n) return;
        const shown = Math.min(n, Math.floor(t / WI_NET_STEP) + 1);
        const cur = shown - 1;
        wiTick("net", cur);

        const textH = p ? 120 : 92;
        const rows = 6;
        const ww = p ? Math.round(W * 0.56) : 300, wh = Math.round(ww / 1.5), bar = p ? 20 : 18;
        const top = p ? 64 : 58;
        const areaH = H - 40 - textH - top;
        const cols = Math.ceil(n / rows);
        const stepY = Math.max(8, Math.min(32, (areaH - wh - bar - (cols - 1) * (p ? 10 : 6)) / (rows - 1)));
        const stepX = p ? Math.max(6, (W - 40 - ww - (cols - 1) * 30) / (rows - 1)) : 30;
        const colX = p ? 30 : Math.max(60, (W - 80 - ww - (rows - 1) * stepX) / Math.max(1, cols - 1));
        for (let k = 0; k < shown; k++) {
            const r = k % rows, col = Math.floor(k / rows);
            const x = 20 + col * colX + r * stepX;
            const y = top + bar + r * stepY + col * (p ? 10 : 6);
            const w = WI_NET[k];
            wiPhotoWin(c, w.src, w.file, x, y, ww, wh, t - k * WI_NET_STEP, { bar, fs: p ? 12 : 11, fallback: w.title });
        }

        const w = WI_NET[cur], u = t - cur * WI_NET_STEP;
        const ty = H - 40 - textH + (p ? 34 : 30);
        c.fillStyle = "#000";
        c.fillRect(0, H - 40 - textH + 4, W, textH - 4);
        const tsz = wiFitSize(c, w.title, p ? 40 : 46, W - 60);
        wiK(c, wiScramble(w.title, u, 0, 0.3), 30, ty, tsz, "#fff", { align: "left", bold: false });
        wiK(c, "by " + w.artist, 30, ty + (p ? 44 : 42), p ? 18 : 16, "#fff", { align: "left", bold: false });
        wiK(c, "made on and for the internet", W - 30, ty + (p ? 74 : 42), p ? 14 : 13, "#fff", { align: "right", bold: false });
    }
};

/* ======================================================== */
/* ADEGAN — ticker & indeks mono                            */
/* Ukuran kanvas: 960x540 (layar lebar) / 540x810 (HP).     */
/* ======================================================== */
const WI_SCENES = [
    {   /* pembuka: DATs raksasa, diam */
        name: "DATs", dur: 1.6,
        draw(c, t) {
            wiBgK(c);
            wiRules(c, false);
            wiK(c, "DATs", WI.W / 2, WI.H / 2 + 12, wiFitSize(c, "DATs", WI.port ? 220 : 360, WI.W - 60), "#fff", { bold: false });
        }
    },
    {   /* tabel kunci → nilai, baris demi baris */
        name: "DATA SPACE", dur: 2.3,
        draw(c, t) {
            const p = WI.port, W = WI.W, H = WI.H;
            wiBgK(c);
            const rows = [["DATs", "DATA SPACE"], ["DATA", "SOUND+LIGHT"], ["NOISE", "IS DATA"]];
            const shown = rows.filter((_, i) => t >= i * 0.32).length;
            const step = p ? Math.min(160, (H - 170) / 3) : 92;
            const y0 = H / 2 - ((shown - 1) * step) / 2;
            wiK(c, "Display // DATSPACE", 24, 30, p ? 12 : 9, "#fff", { align: "left", bold: false });
            wiK(c, "Data Space Regular", 24, p ? 46 : 42, p ? 12 : 9, "#fff", { align: "left", bold: false });
            rows.forEach(([k, v], i) => {
                if (t < i * 0.32) return;
                const y = y0 + i * step;
                const val = wiScramble(v, t, i * 0.32, 0.5);
                c.fillStyle = WI.pat[4];
                c.fillRect(0, y + step / 2, W, 1);
                if (p) {
                    wiK(c, k, 36, y - step * 0.23, 40, "#fff", { align: "left", bold: false });
                    wiK(c, val, W - 36, y + step * 0.19, 64, "#fff", { align: "right", bold: false });
                } else {
                    wiK(c, k, 90, y, 78, "#fff", { align: "left", bold: false });
                    wiK(c, val, W - 80, y, 78, "#fff", { align: "right", bold: false });
                }
            });
        }
    },
    ...WI_DESC.map(([k, txt], i) => wiDescScene(k, txt, i % 2 === 0)),
    ...(WI_ACTS.length ? [WI_ACTIVITY_SCENE] : []),
    ...(WI_NET.length ? [WI_NETART_SCENE] : []),
    {   /* indeks panjang: gulir + zoom out */
        name: "INDEX", dur: 5.2, light: true,
        draw(c, t) {
            const p = WI.port, W = WI.W, H = WI.H;
            wiBgW(c);
            if (!WI.rows || WI.rowsPort !== p) { WI.rows = wiIndexRows(); WI.rowsPort = p; }
            const rows = WI.rows;
            const s = 1 - wiEase((t - 0.9) / 2.6) * (p ? 0.5 : 0.66);
            const rowH = p ? 34 : 38, size = p ? 26 : 30;
            const cols = p ? [20, 290] : [24, 360, 660];
            const scroll = t * 150;
            c.save();
            c.translate(W * (1 - s) - 24 * (1 - s), 0);
            c.scale(s, s);
            const viewH = H / s;
            const first = Math.floor(scroll / rowH) - 1;
            const last = first + Math.ceil(viewH / rowH) + 2;
            c.font = wiFont(size);
            c.textAlign = "left";
            c.textBaseline = "middle";
            for (let r = first; r <= last; r++) {
                const row = rows[((r % rows.length) + rows.length) % rows.length];
                const y = r * rowH - scroll + rowH / 2 + 8;
                c.fillStyle = WI.patK[5];
                c.fillRect(0, y + rowH / 2, W, 1);
                c.fillStyle = "#000";
                cols.forEach((x, ci) => c.fillText(row[ci], x, y));
            }
            c.restore();
            if (s < 0.75) {
                const lines = p
                    ? ["Creative exploration", "space", "DATs (Data Space)", "// MEAI Studio", "datspace.club"]
                    : ["Creative exploration space", "DATs (Data Space) // MEAI Studio", "datspace.club"];
                const lv = wiStep((0.75 - s) / 0.2);
                const fs = p ? 15 : 11, gap = p ? 20 : 15;
                c.fillStyle = "#fff";
                c.fillRect(0, 14, p ? 250 : 260, lines.length * gap + 14);
                wiLayer(lv, (o) => lines.forEach((l, i) => wiK(o, l, 20, 28 + i * gap, fs, "#000", { align: "left", bold: l.startsWith("DATs") || l.startsWith("//") })));
            }
        }
    },
    {   /* penutup: ticker lalu nama */
        name: "datspace.club", dur: 3.6,
        draw(c, t) {
            const p = WI.port, W = WI.W, H = WI.H, cx = W / 2, cy = H / 2;
            wiBgK(c);
            wiRules(c, false);
            if (t < 0.9) {
                wiK(c, "datspace.club", W + 20 - t * (p ? 1900 : 2600), cy + 12, p ? 240 : 360, "#fff", { align: "left", bold: false });
            } else if (p) {
                wiK(c, wiScramble("datspace.club", t, 0.9, 0.5), cx, cy - 60, wiFitSize(c, "datspace.club", 68, W - 60), "#fff", { bold: false });
                wiType(c, "a creative exploration space", t, 1.4, cx, cy + 30, 22, { align: "center", cps: 45 });
                wiType(c, "under MEAI STUDIO", t, 2.0, cx, cy + 62, 22, { align: "center", cps: 45 });
                wiType(c, "audiovisual // net-art", t, 2.4, cx, cy + 114, 19, { align: "center", cps: 50 });
                wiType(c, "generative // live set", t, 2.8, cx, cy + 142, 19, { align: "center", cps: 50 });
            } else {
                wiK(c, wiScramble("datspace.club", t, 0.9, 0.5), cx, cy - 50, wiFitSize(c, "datspace.club", 110, W - 120), "#fff", { bold: false });
                wiType(c, "a creative exploration space under MEAI STUDIO", t, 1.6, cx, cy + 48, 18, { align: "center", cps: 45 });
                wiType(c, "audiovisual // net-art // generative // live set", t, 2.3, cx, cy + 80, 16, { align: "center", cps: 50 });
            }
        }
    }
];

/* ---------- jendela & kontrol ---------- */
function wiInjectStyle() {
    if (document.getElementById("wi-style")) return;
    const st = document.createElement("style");
    st.id = "wi-style";
    st.textContent = `
.content.home-motion {
    top: 50%; bottom: auto; transform: translate(-50%, -50%);
    padding: 0; text-align: left; font-size: 13px; line-height: 1.2;
    background: var(--paper, #000); border: 1px solid var(--ink, #fff); border-radius: 4px;
}
.content.home-motion::before {
    content: attr(data-title);
    display: block; height: 28px; line-height: 28px; padding: 0 72px 0 10px;
    background: var(--win-controls) no-repeat right 6px center, var(--ink, #fff);
    border-bottom: 1px solid var(--ink, #fff); color: var(--paper, #000);
    font-family: var(--font); font-size: 13px; letter-spacing: 0.5px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.content.home-motion .wi-canvas {
    position: static; top: auto; left: auto; z-index: auto;
    display: block; margin: 0 auto; background: #000; border-bottom: 1px solid var(--ink, #fff); image-rendering: pixelated; cursor: pointer;
}
.wi-controls { display: flex; align-items: center; gap: 6px; padding: 8px; }
.wi-controls button {
    font-family: var(--font); font-size: 13px; line-height: 1; padding: 6px 10px;
    background: var(--paper, #000); color: var(--ink, #fff);
    border: 1px solid var(--ink, #fff); border-radius: 4px; cursor: pointer; white-space: nowrap;
}
.wi-controls button:hover, .wi-controls button[aria-pressed="true"] { background: var(--ink, #fff); color: var(--paper, #000); }
.wi-controls button:active { transform: translate(1px, 1px); }
.wi-segs { flex: 1; display: flex; gap: 3px; min-width: 120px; }
.wi-segs button { flex: 1; height: 12px; padding: 0; border-radius: 0; }
.wi-segs button.done { background: var(--ink, #fff); }
.wi-segs button.now { background-image: var(--d50); background-color: var(--paper, #000); }
.wi-label { min-width: 21ch; color: var(--ink, #fff); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 768px) {
    /* ukuran & posisi sama dengan jendela README (.content.home-desc) */
    .content.home-motion.wi-fit {
        width: calc(100vw - 32px); height: 68vh; max-width: none; box-sizing: border-box;
        top: 50%; transform: translate(-50%, -50%);
        display: flex; flex-direction: column; overflow: hidden;
    }
    .content.home-motion::before { font-size: 11px; flex: 0 0 auto; }
    .content.home-motion.wi-fit .wi-canvas { flex: 0 0 auto; }
    .content.home-motion.wi-fit .wi-controls { margin-top: auto; }
    .wi-controls { flex-wrap: wrap; gap: 5px; }
    .wi-segs { order: -1; flex: 1 1 100%; min-width: 0; }
    .wi-segs button { height: 14px; }
    .wi-label { display: none; }
    .wi-controls button { font-size: 11px; padding: 8px 8px; }
    .wi-controls [data-wi="sound"] { margin-left: auto; }
}
`;
    document.head.appendChild(st);
}

function wiResize() {
    if (!WI.cv) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const ctrl = content.querySelector(".wi-controls");
    const fit = (v) => Math.floor(Math.max(140, v));
    const narrow = vw <= 768;
    content.classList.toggle("wi-fit", narrow);
    let w, h;
    if (narrow) {
        /* HP: jendela = ukuran jendela README; kanvas mengisi ruang di dalamnya */
        WI.port = true;
        WI.W = 540;
        WI.cv.style.width = "10px";
        WI.cv.style.height = "10px";
        const box = content.getBoundingClientRect();
        const bar = parseFloat(getComputedStyle(content, "::before").height) || 28;
        w = Math.floor(box.width - 2);
        h = Math.floor(box.height - 2 - (bar + 1) - 1 - (ctrl ? ctrl.offsetHeight : 64));
        h = Math.max(120, h);
        WI.H = Math.round((WI.W * h) / w);
    } else {
        /* layar lebar 16:9, tablet tegak 2:3 */
        WI.port = vw < vh;
        WI.W = WI.port ? 540 : 960;
        WI.H = WI.port ? 810 : 540;
        w = WI.port
            ? fit(Math.min(540, vw - 36, ((vh - 300) * 2) / 3))
            : fit(Math.min(1000, vw - (vw < 900 ? 48 : 160), ((vh - 260) * 16) / 9));
        h = Math.round((w * WI.H) / WI.W);
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    WI.cv.style.width = w + "px";
    WI.cv.style.height = h + "px";
    WI.cv.width = WI.off.width = Math.round(w * dpr);
    WI.cv.height = WI.off.height = Math.round(h * dpr);
    WI.k = WI.cv.width / WI.W;
    WI.ctx.imageSmoothingEnabled = WI.octx.imageSmoothingEnabled = false;
}

function wiUpdateUI() {
    const ui = WI.ui;
    if (!ui) return;
    ui.segs.forEach((b, i) => {
        b.classList.toggle("done", i < WI.scene || (WI.ended && i === WI.scene));
        b.classList.toggle("now", i === WI.scene && !WI.ended);
    });
    ui.label.textContent = `// ${WI_SCENES[WI.scene].name}`;
    ui.play.textContent = WI.ended ? "// REPLAY" : WI.playing ? "II PAUSE" : "> PLAY";
    ui.sound.textContent = WI.sound ? "SOUND ON" : "SOUND OFF";
    ui.sound.setAttribute("aria-pressed", String(!WI.sound));
}

function wiGo(i) {
    WI.scene = Math.max(0, Math.min(WI_SCENES.length - 1, i));
    WI.t = 0;
    WI.ended = false;
    WI.playing = true;
    wiOnScene();
}

function wiOnScene() {
    if (typeof glitchFrames !== "undefined") glitchFrames = 6;
    if (WI.sound && typeof triggerSound === "function") triggerSound();
    wiUpdateUI();
}

function wiTogglePlay() {
    if (WI.ended) { wiGo(0); return; }
    WI.playing = !WI.playing;
    wiUpdateUI();
}

function wiKey(e) {
    if (!WI.cv) return;
    if (e.key === " ") { e.preventDefault(); wiTogglePlay(); }
    else if (e.key === "ArrowRight") wiGo(WI.scene + 1);
    else if (e.key === "ArrowLeft") wiGo(WI.scene - 1);
    else if (e.key === "Escape" && typeof goBack === "function") goBack();
}

function openWhatIsMotion() {
    stopWhatIsMotion();
    wiInjectStyle();
    WI_FONT = getComputedStyle(document.body).fontFamily || WI_FONT;

    content.className = "content home-motion";
    content.dataset.title = "C:\\DATS\\WHAT_IS.EXE";
    const summary = "Motion graphic: DATs (Data Space) is a creative exploration space under MEAI Studio, a playground and testing ground where data, sound and light are deconstructed and reassembled. A meeting point for visual artists, experimental audio and audiovisual creators. Programs DATs_In, DATs_Out, DATs_To, and an internet art archive. datspace.club";
    content.innerHTML = `
        <canvas class="wi-canvas" role="img" aria-label="${summary}"></canvas>
        <div class="wi-controls">
            <button type="button" data-wi="prev" aria-label="Adegan sebelumnya">&lt;&lt;</button>
            <button type="button" data-wi="play">II PAUSE</button>
            <button type="button" data-wi="next" aria-label="Adegan berikutnya">&gt;&gt;</button>
            <div class="wi-segs">${WI_SCENES.map((s, i) => `<button type="button" data-wi-seg="${i}" aria-label="${s.name}"></button>`).join("")}</div>
            <span class="wi-label"></span>
            <button type="button" data-wi="sound">SOUND ON</button>
            <button type="button" data-wi="text">// READ TEXT</button>
        </div>`;
    playDitherTransition();

    WI.cv = content.querySelector(".wi-canvas");
    WI.ctx = WI.cv.getContext("2d");
    WI.off = document.createElement("canvas");
    WI.octx = WI.off.getContext("2d");
    WI.pat = wiMakePatterns(WI.ctx);
    WI.patK = wiMakePatterns(WI.ctx, "#000");
    WI.opat = wiMakePatterns(WI.octx);
    WI.rows = null;
    WI.ui = {
        segs: [...content.querySelectorAll("[data-wi-seg]")],
        label: content.querySelector(".wi-label"),
        play: content.querySelector('[data-wi="play"]'),
        sound: content.querySelector('[data-wi="sound"]')
    };

    content.querySelector(".wi-controls").addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        const act = b.dataset.wi;
        if (b.dataset.wiSeg) wiGo(+b.dataset.wiSeg);
        else if (act === "prev") wiGo(WI.scene - 1);
        else if (act === "next") wiGo(WI.scene + 1);
        else if (act === "play") wiTogglePlay();
        else if (act === "sound") { WI.sound = !WI.sound; wiUpdateUI(); }
        else if (act === "text") showHomeReadme();
    });
    WI.cv.addEventListener("click", wiTogglePlay);

    WI.tickKey = "";
    WI_ACTS.forEach((a) => a.srcs.forEach(wiLoadPhoto));
    WI_NET.forEach((w) => wiLoadPhoto(w.src));

    wiResize();
    window.addEventListener("resize", wiResize);
    document.addEventListener("keydown", wiKey);

    WI.scene = 0; WI.t = 0; WI.playing = true; WI.ended = false;
    WI.last = performance.now();
    wiUpdateUI();
    WI.raf = requestAnimationFrame(wiFrame);
}

function stopWhatIsMotion() {
    if (WI.raf) cancelAnimationFrame(WI.raf);
    WI.raf = 0;
    WI.cv = null;
    WI.ui = null;
    window.removeEventListener("resize", wiResize);
    document.removeEventListener("keydown", wiKey);
}

function wiRender() {
    const c = WI.ctx;
    c.setTransform(WI.k, 0, 0, WI.k, 0, 0);
    const sc = WI_SCENES[WI.scene];
    c.fillStyle = sc.light ? "#fff" : "#000";
    c.fillRect(0, 0, WI.W, WI.H);
    c.lineCap = "butt"; c.lineJoin = "miter"; c.setLineDash([]);
    c.letterSpacing = "0px";
    sc.draw(c, WI.t);
}

function wiFrame(now) {
    if (!WI.cv || !WI.cv.isConnected) { stopWhatIsMotion(); return; }
    const dt = Math.min(0.05, Math.max(0, (now - WI.last) / 1000));
    WI.last = now;
    if (WI.playing && !document.hidden) {
        WI.t += dt;
        const sc = WI_SCENES[WI.scene];
        if (WI.t >= sc.dur) {
            if (WI.scene < WI_SCENES.length - 1) { WI.scene++; WI.t = 0; wiOnScene(); }
            else { WI.t = sc.dur - 0.001; WI.playing = false; WI.ended = true; wiUpdateUI(); }
        }
    }
    wiRender();
    WI.raf = requestAnimationFrame(wiFrame);
}
