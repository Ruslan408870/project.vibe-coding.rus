// Демонстрационные команды, которые детерминированно зависят от локации.
(() => {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const trainerRoles = [
    { code: "strength", key: "roleStrength" },
    { code: "yoga", key: "roleYoga" },
    { code: "crossfit", key: "svcCrossfit" },
    { code: "swimming", key: "roleSwim" },
    { code: "pilates", key: "classPilates" },
    { code: "boxing", key: "trainerRoleBoxing" },
    { code: "cardio", key: "trainerRoleCardio" },
    { code: "functional", key: "roleFunctional" },
  ];
  const internationalNames = {
    female: ["Alex", "Avery", "Casey", "Jordan", "Morgan", "Riley", "Sam", "Taylor"],
    male: ["Alex", "Cameron", "Chris", "Jamie", "Jordan", "Morgan", "Riley", "Taylor"],
    surnames: ["Anderson", "Bennett", "Carter", "Hayes", "Morgan", "Reed", "Taylor", "Walker"],
  };
  const countryNames = {
    AE: { female: ["Aisha", "Amal", "Hana", "Layla", "Mariam", "Noor"], male: ["Adel", "Faris", "Hassan", "Khalid", "Omar", "Samir"], surnames: ["Abbas", "Haddad", "Hassan", "Khalil", "Mansour", "Nasser"] },
    AT: { female: ["Anna", "Eva", "Hannah", "Laura", "Mia", "Sophie"], male: ["David", "Felix", "Jonas", "Lukas", "Paul", "Simon"], surnames: ["Bauer", "Fischer", "Gruber", "Hofer", "Mayer", "Wagner"] },
    BY: { female: ["Alena", "Darya", "Irina", "Marina", "Nastya", "Svetlana"], male: ["Artem", "Dmitry", "Ilya", "Maksim", "Pavel", "Yuri"], surnames: ["Ivanov", "Kovalev", "Morozov", "Novik", "Sokolov", "Volkov"] },
    CN: { female: ["Chen", "Jing", "Mei", "Rui", "Xia", "Yun"], male: ["Bo", "Hao", "Jun", "Lei", "Wei", "Yi"], surnames: ["Chen", "Li", "Liu", "Wang", "Wu", "Zhang"] },
    DE: { female: ["Anna", "Clara", "Emma", "Lena", "Mia", "Sophie"], male: ["Ben", "Felix", "Jonas", "Leon", "Lukas", "Paul"], surnames: ["Bauer", "Fischer", "Hoffmann", "Meyer", "Schmidt", "Weber"] },
    ES: { female: ["Alba", "Carmen", "Elena", "Lucia", "Marta", "Sofia"], male: ["Daniel", "Diego", "Hugo", "Javier", "Lucas", "Pablo"], surnames: ["Garcia", "Lopez", "Martin", "Perez", "Sanchez", "Torres"] },
    FR: { female: ["Camille", "Chloe", "Emma", "Ines", "Lea", "Manon"], male: ["Hugo", "Jules", "Louis", "Lucas", "Mathis", "Noah"], surnames: ["Bernard", "Dubois", "Leroy", "Moreau", "Petit", "Robert"] },
    GB: { female: ["Amelia", "Ella", "Grace", "Isla", "Lucy", "Maya"], male: ["Adam", "Ethan", "Harry", "Jack", "Oliver", "Theo"], surnames: ["Brown", "Clarke", "Davies", "Evans", "Taylor", "Wilson"] },
    IN: { female: ["Aditi", "Anaya", "Diya", "Isha", "Mira", "Priya"], male: ["Arjun", "Dev", "Kabir", "Neel", "Rohan", "Vikram"], surnames: ["Kapoor", "Mehta", "Patel", "Rao", "Shah", "Singh"] },
    KZ: { female: ["Aigerim", "Aruzhan", "Dana", "Madina", "Mira", "Zarina"], male: ["Ayan", "Askar", "Daniyar", "Nurlan", "Timur", "Yerlan"], surnames: ["Akhmetov", "Karimov", "Nurgaliyev", "Sadykova", "Tulegenov", "Yermekov"] },
    RU: { female: ["Alina", "Anna", "Daria", "Elena", "Irina", "Maria"], male: ["Alexey", "Andrey", "Dmitry", "Ilya", "Mikhail", "Pavel"], surnames: ["Ivanov", "Kovalev", "Morozov", "Orlov", "Smirnov", "Volkov"] },
    TR: { female: ["Aylin", "Defne", "Elif", "Merve", "Selin", "Zeynep"], male: ["Alican", "Emre", "Kerem", "Mert", "Ozan", "Yusuf"], surnames: ["Aydin", "Demir", "Kaya", "Sahin", "Yilmaz", "Yildiz"] },
    UZ: { female: ["Aziza", "Dilnoza", "Madina", "Malika", "Nilufar", "Zarina"], male: ["Aziz", "Bekzod", "Jasur", "Sardor", "Timur", "Yusuf"], surnames: ["Abdullayev", "Karimov", "Nazarov", "Rakhimov", "Tursunov", "Yusupov"] },
    US: { female: ["Ava", "Chloe", "Emma", "Maya", "Olivia", "Zoe"], male: ["Aiden", "Ethan", "James", "Liam", "Noah", "Ryan"], surnames: ["Anderson", "Bennett", "Carter", "Harris", "Reed", "Walker"] },
  };
  const bodyTypes = ["athletic", "sturdy", "slim", "solid", "swimmer"];
  const skinTones = ["light", "fair", "medium", "olive", "brown", "deep"];
  const hairstyles = ["short", "curly", "bob", "long", "bun"];
  const hairColors = ["black", "brown", "auburn", "blonde", "silver"];
  const clothingColors = ["green", "darkGreen", "orange", "blue", "violet"];
  const backgroundTones = ["mint", "peach", "sky", "lavender"];
  const ageBands = [[22, 29], [30, 37], [38, 45], [46, 55]];
  let activeCountryCode = "";
  let activeCity = "";

  const hashString = (value) => {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  };

  const createRandom = (seed) => {
    let state = seed || 1;
    return () => {
      state += 0x6D2B79F5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  };

  const shuffle = (items, random) => {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  };

  const pick = (items, random) => items[Math.floor(random() * items.length)];

  function getTeam(countryCode, city) {
    const normalizedCode = String(countryCode || "").trim().toUpperCase();
    const normalizedCity = String(city || "").trim().normalize("NFC").toLowerCase();
    const random = createRandom(hashString(`${normalizedCode}|${normalizedCity}`));
    const names = countryNames[normalizedCode] || internationalNames;
    const roles = shuffle(trainerRoles, random);
    const shuffledBodies = shuffle(bodyTypes, random);
    const shuffledSkin = shuffle(skinTones, random);
    const shuffledHair = shuffle(hairstyles, random);
    const shuffledHairColors = shuffle(hairColors, random);
    const shuffledAgeBands = shuffle(ageBands, random);
    const achievementTemplates = shuffle(["master", "certificate", "competitors"], random);

    return Array.from({ length: 4 }, (_, index) => {
      const gender = index % 2 === 0 ? "female" : "male";
      const ageBand = shuffledAgeBands[index];
      const specialization = roles[index].code;
      const achievementCount = 2 + Math.floor(random() * 2);
      const achievements = achievementTemplates.slice(0, achievementCount).map((achievement) => ({
        key: `trainerAchievement${achievement[0].toUpperCase()}${achievement.slice(1)}`,
        values: achievement === "master" || achievement === "certificate"
          ? { specialization, year: 2019 + Math.floor(random() * 8) }
          : { count: 15 + Math.floor(random() * 86) },
      }));

      return {
        name: `${pick(names[gender], random)} ${pick(names.surnames, random)}`,
        gender,
        specialization,
        experience: 3 + Math.floor(random() * 13),
        achievements,
        age: ageBand[0] + Math.floor(random() * (ageBand[1] - ageBand[0] + 1)),
        bodyType: shuffledBodies[index],
        skinTone: shuffledSkin[index],
        hairstyle: shuffledHair[index],
        hairColor: shuffledHairColors[index],
        clothingColor: pick(clothingColors, random),
        backgroundTone: pick(backgroundTones, random),
      };
    });
  }

  function renderAvatar(trainer) {
    const svg = document.createElementNS(SVG_NS, "svg");
    const append = (tagName, attributes, parent = svg) => {
      const element = document.createElementNS(SVG_NS, tagName);
      Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
      parent.append(element);
      return element;
    };
    const skin = skinTones.includes(trainer.skinTone) ? trainer.skinTone : skinTones[0];
    const hair = hairColors.includes(trainer.hairColor) ? trainer.hairColor : hairColors[0];
    const hairstyle = hairstyles.includes(trainer.hairstyle) ? trainer.hairstyle : hairstyles[0];
    const bodyType = bodyTypes.includes(trainer.bodyType) ? trainer.bodyType : bodyTypes[0];
    const clothing = clothingColors.includes(trainer.clothingColor) ? trainer.clothingColor : clothingColors[0];
    const background = backgroundTones.includes(trainer.backgroundTone) ? trainer.backgroundTone : backgroundTones[0];
    const torsoWidth = { athletic: 156, sturdy: 178, slim: 124, solid: 188, swimmer: 166 }[bodyType];
    const torsoLeft = (360 - torsoWidth) / 2;
    const hairFill = `var(--trainer-hair-${hair})`;
    const skinFill = `var(--trainer-skin-${skin})`;

    svg.setAttribute("class", `trainer-avatar trainer-avatar-${background}`);
    svg.setAttribute("viewBox", "0 0 360 360");
    svg.setAttribute("aria-hidden", "true");
    append("rect", { width: "360", height: "360", fill: `var(--trainer-bg-${background})` });
    append("path", {
      d: `M ${torsoLeft - 24} 360 Q ${torsoLeft - 18} 228 180 220 Q ${360 - torsoLeft + 18} 228 ${360 - torsoLeft + 24} 360 Z`,
      fill: `var(--trainer-clothes-${clothing})`,
    });
    append("path", { d: "M 115 360 Q 121 275 142 246 L 157 262 L 150 360 Z", fill: skinFill });
    append("path", { d: "M 245 360 Q 239 275 218 246 L 203 262 L 210 360 Z", fill: skinFill });
    append("rect", { x: "164", y: "191", width: "32", height: "47", rx: "14", fill: skinFill });
    if (hairstyle === "long" || hairstyle === "bob") {
      append("path", { d: "M 132 118 Q 127 47 180 47 Q 233 47 228 118 L 226 202 Q 210 230 199 214 L 201 127 L 159 127 L 161 214 Q 146 230 134 202 Z", fill: hairFill });
    }
    if (hairstyle === "bun") append("circle", { cx: "180", cy: "54", r: "23", fill: hairFill });
    append("ellipse", { cx: "180", cy: "119", rx: "45", ry: "57", fill: skinFill });
    append("path", { d: "M 136 119 Q 132 57 180 57 Q 228 57 224 119 Q 205 91 180 94 Q 155 91 136 119 Z", fill: hairFill });
    if (hairstyle === "curly") {
      [143, 158, 174, 190, 207, 220].forEach((cx, index) => append("circle", {
        cx: String(cx), cy: String(index % 2 ? 68 : 76), r: "15", fill: hairFill,
      }));
    }
    append("ellipse", { cx: "163", cy: "121", rx: "4", ry: "3", fill: "var(--ink)" });
    append("ellipse", { cx: "197", cy: "121", rx: "4", ry: "3", fill: "var(--ink)" });
    append("path", { d: "M 168 148 Q 180 157 192 148", fill: "none", stroke: "var(--green-dark)", "stroke-width": "3", "stroke-linecap": "round" });
    append("path", { d: "M 160 239 L 180 261 L 200 239", fill: "none", stroke: "var(--white)", "stroke-width": "8", "stroke-linecap": "round", "stroke-linejoin": "round" });
    return svg;
  }

  const createText = (tagName, className, text) => {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    return element;
  };

  function renderTeam(countryCode, city) {
    const container = document.querySelector("#trainers-grid");
    if (!container) return [];
    activeCountryCode = String(countryCode || "").trim().toUpperCase();
    activeCity = String(city || "").trim();
    const team = getTeam(activeCountryCode, activeCity);
    const roleKeys = Object.fromEntries(trainerRoles.map((role) => [role.code, role.key]));
    const cards = team.map((trainer) => {
      const card = document.createElement("article");
      card.className = "trainer-card reveal is-visible";
      const portrait = document.createElement("div");
      portrait.className = "trainer-photo";
      portrait.append(renderAvatar(trainer));
      const socialMark = createText("span", "trainer-social", "↗");
      socialMark.setAttribute("aria-hidden", "true");
      portrait.append(socialMark);

      const info = document.createElement("div");
      info.className = "trainer-info";
      info.append(createText("h3", "", trainer.name));
      info.append(createText("p", "trainer-role", window.t(roleKeys[trainer.specialization])));
      info.append(createText("span", "trainer-experience", window.t("experience", { years: trainer.experience })));
      info.append(createText("span", "trainer-age", window.t("trainerAge", { age: trainer.age })));
      info.append(createText("h4", "trainer-achievements-title", window.t("trainerAchievements")));
      const achievementList = document.createElement("ul");
      achievementList.className = "trainer-achievements";
      trainer.achievements.forEach((achievement) => {
        achievementList.append(createText("li", "", window.t(achievement.key, {
          ...achievement.values,
          specialization: window.t(roleKeys[achievement.values.specialization] || "roleFunctional"),
        })));
      });
      info.append(achievementList);
      card.append(portrait, info);
      return card;
    });
    container.replaceChildren(...cards);
    return team;
  }

  const readSavedLocation = () => {
    try {
      return JSON.parse(localStorage.getItem("vitalife-location-v1") || "null");
    } catch (error) {
      console.warn("Не удалось прочитать сохранённую локацию тренеров.", error);
      return null;
    }
  };

  const renderSavedTeam = () => {
    const location = readSavedLocation();
    renderTeam(location?.country?.code, location?.city);
  };
  const renderActiveTeam = () => renderTeam(activeCountryCode, activeCity);

  document.addEventListener("vitalife:countrychange", (event) => {
    const country = event.detail?.country;
    const savedLocation = readSavedLocation();
    const savedCity = country?.code && savedLocation?.country?.code === country.code
      ? savedLocation.city
      : "";
    renderTeam(country?.code, savedCity);
  });
  document.addEventListener("vitalife:locationchange", (event) => {
    const location = event.detail;
    renderTeam(location?.country?.code, location?.city);
  });
  document.addEventListener("vitalife:languagechange", renderActiveTeam);
  document.addEventListener("DOMContentLoaded", renderSavedTeam, { once: true });

  window.VitaStaff = { getTeam, renderAvatar, renderTeam };
})();
