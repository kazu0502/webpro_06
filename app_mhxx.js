"use strict";

const path = require("node:path");
const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use("/mhxx/assets", express.static(path.join(__dirname, "public", "mhxx")));

const monsters = [
  {
    id: 1,
    name: "ショウグンギザミ",
    species: "甲殻種",
    weakness: "火・雷",
    habitat: "沼地・火山・遺群嶺",
    notes: ""
  },
  {
    id: 2,
    name: "ザボアザギル",
    species: "両生種",
    weakness: "火・雷",
    habitat: "氷海",
    notes: ""
  }
];

const weapons = [
  {
    id: 1,
    name: "真飛竜刀【双獄炎】（LV6）",
    type: "太刀",
    attack: 300,
    affinity: 10,
    element: "火44",
    materials: "獰猛化雌火竜厚鱗×3、獰猛化火竜厚鱗×3、煌炎の雫×3、獰猛化狩猟の証Ⅵ×1",
    notes: ""
  },
  {
    id: 2,
    name: "鎧裂鎌ドヒキサキ（LV5）",
    type: "太刀",
    attack: 330,
    affinity: 5,
    element: "無属性",
    materials: "鎧裂狩猟の証5×1、鎧裂の剛爪×3、鎧裂の重龍頭殻×4、極上黒真珠×4",
    notes: ""
  }
];

const quests = [
  {
    id: 1,
    name: "ショウグンギザミを愛でたくて",
    category: "村",
    difficulty: "★4",
    objective: "ショウグンギザミ1匹の捕獲",
    target: "ショウグンギザミ",
    location: "火山",
    rewards: "5,100z",
    completed: false
  },
  {
    id: 2,
    name: "ぷくぅーっ！ザボアザギル！",
    category: "村",
    difficulty: "★8",
    objective: "ザボアザギル1頭の狩猟",
    target: "ザボアザギル",
    location: "氷海",
    rewards: "4,500z",
    completed: false
  },
  {
    id: 3,
    name: "熱愛発覚！？ 竜達の密会！",
    category: "集会所",
    difficulty: "★7",
    objective: "ライゼクス1頭とリオレイア1頭の狩猟",
    target: "ライゼクス、リオレイア",
    location: "遺跡平原",
    rewards: "13,800z",
    completed: false
  }
];

let nextMonsterId = Math.max(0, ...monsters.map(monster => monster.id)) + 1;
let nextWeaponId = Math.max(0, ...weapons.map(weapon => weapon.id)) + 1;
let nextQuestId = Math.max(0, ...quests.map(quest => quest.id)) + 1;
const requiredMonsterFields = {
  name: "名前",
  species: "種族",
  weakness: "弱点属性",
  habitat: "生息地"
};
const requiredWeaponFields = {
  name: "武器名",
  type: "武器種",
  element: "属性",
  materials: "必要素材"
};
const requiredQuestFields = {
  name: "クエスト名",
  category: "区分",
  difficulty: "難易度",
  objective: "達成条件",
  location: "目的地",
  rewards: "メイン報酬金"
};
const monsterNotFound = "指定されたモンスターは見つかりません。";
const weaponNotFound = "指定された武器は見つかりません。";
const questNotFound = "指定されたクエストは見つかりません。";
const parseForm = express.urlencoded({ extended: false });

function findMonster(id) {
  return monsters.find(monster => String(monster.id) === id);
}

function findWeapon(id) {
  return weapons.find(weapon => String(weapon.id) === id);
}

function findQuest(id) {
  return quests.find(quest => String(quest.id) === id);
}

function readTextFields(body, requiredFields, optionalField, optionalLabel) {
  const fields = {};
  for (const [field, label] of Object.entries(requiredFields)) {
    const value = body[field];
    if (typeof value !== "string" || value.trim() === "") {
      return { error: `${label}を入力してください。` };
    }
    fields[field] = value.trim();
  }

  const { [optionalField]: value = "" } = body;
  if (typeof value !== "string") {
    return { error: `${optionalLabel}は1つの入力欄から送信してください。` };
  }

  fields[optionalField] = value.trim();
  return { fields };
}

function parseInteger(value) {
  if (typeof value !== "string" || !/^[+-]?\d+$/.test(value.trim())) {
    return NaN;
  }

  return Number(value);
}

function readWeaponFields(body) {
  const { fields, error } = readTextFields(body, requiredWeaponFields, "notes", "補足メモ");
  if (error) {
    return { error };
  }

  const attack = parseInteger(body.attack);
  if (!Number.isSafeInteger(attack) || attack < 0) {
    return { error: "攻撃力は0以上の整数を入力してください。" };
  }

  const affinity = parseInteger(body.affinity);
  if (!Number.isSafeInteger(affinity) || affinity < -100 || affinity > 100) {
    return { error: "会心率は-100以上100以下の整数を入力してください。" };
  }

  return { fields: { ...fields, attack, affinity } };
}

function readQuestFields(body, defaultCompleted) {
  const { fields, error } = readTextFields(body, requiredQuestFields, "target", "対象モンスター");
  if (error) {
    return { error };
  }

  const { completed = defaultCompleted } = body;
  if (completed !== "true" && completed !== "false") {
    return { error: "クリア状況にはtrueまたはfalseを指定してください。" };
  }

  return { fields: { ...fields, completed: completed === "true" } };
}

app.get("/mhxx", (req, res) => {
  res.render("mhxx/index");
});

app.get("/mhxx/monsters", (req, res) => {
  res.render("mhxx/monsters", { monsters });
});

app.get("/mhxx/monsters/new", (req, res) => {
  res.render("mhxx/monster_form", { monster: {} });
});

app.get("/mhxx/monsters/:id", (req, res) => {
  const monster = findMonster(req.params.id);
  if (!monster) {
    return res.status(404).render("mhxx/monster_not_found", { message: monsterNotFound });
  }

  res.render("mhxx/monster_detail", { monster });
});

app.get("/mhxx/monsters/:id/edit", (req, res) => {
  const monster = findMonster(req.params.id);
  if (!monster) {
    return res.status(404).render("mhxx/monster_not_found", { message: monsterNotFound });
  }

  res.render("mhxx/monster_form", { monster });
});

app.get("/api/mhxx/monsters", (req, res) => {
  res.json({ data: monsters });
});

app.post("/api/mhxx/monsters", parseForm, (req, res) => {
  const { fields, error } = readTextFields(req.body, requiredMonsterFields, "notes", "攻略メモ");
  if (error) {
    return res.status(400).json({ error });
  }

  const monster = { id: nextMonsterId, ...fields };
  monsters.push(monster);
  nextMonsterId += 1;
  res.status(201).json({ data: monster });
});

app.get("/api/mhxx/monsters/:id", (req, res) => {
  const monster = findMonster(req.params.id);
  if (!monster) {
    return res.status(404).json({ error: monsterNotFound });
  }

  res.json({ data: monster });
});

app.put("/api/mhxx/monsters/:id", parseForm, (req, res) => {
  const monster = findMonster(req.params.id);
  if (!monster) {
    return res.status(404).json({ error: monsterNotFound });
  }

  const { fields, error } = readTextFields(req.body, requiredMonsterFields, "notes", "攻略メモ");
  if (error) {
    return res.status(400).json({ error });
  }

  Object.assign(monster, fields);
  res.json({ data: monster });
});

app.delete("/api/mhxx/monsters/:id", (req, res) => {
  const monster = findMonster(req.params.id);
  if (!monster) {
    return res.status(404).json({ error: monsterNotFound });
  }

  monsters.splice(monsters.indexOf(monster), 1);
  res.status(204).end();
});

app.get("/mhxx/weapons", (req, res) => {
  res.render("mhxx/weapons", { weapons });
});

app.get("/mhxx/weapons/new", (req, res) => {
  res.render("mhxx/weapon_new");
});

app.get("/mhxx/weapons/:id", (req, res) => {
  const weapon = findWeapon(req.params.id);
  if (!weapon) {
    return res.status(404).render("mhxx/weapon_not_found", { message: weaponNotFound });
  }

  res.render("mhxx/weapon_detail", { weapon });
});

app.get("/mhxx/weapons/:id/edit", (req, res) => {
  const weapon = findWeapon(req.params.id);
  if (!weapon) {
    return res.status(404).render("mhxx/weapon_not_found", { message: weaponNotFound });
  }

  res.render("mhxx/weapon_form", { weapon });
});

app.get("/api/mhxx/weapons", (req, res) => {
  res.json({ data: weapons });
});

app.post("/api/mhxx/weapons", parseForm, (req, res) => {
  const { fields, error } = readWeaponFields(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const weapon = { id: nextWeaponId, ...fields };
  weapons.push(weapon);
  nextWeaponId += 1;
  res.status(201).json({ data: weapon });
});

app.get("/api/mhxx/weapons/:id", (req, res) => {
  const weapon = findWeapon(req.params.id);
  if (!weapon) {
    return res.status(404).json({ error: weaponNotFound });
  }

  res.json({ data: weapon });
});

app.put("/api/mhxx/weapons/:id", parseForm, (req, res) => {
  const weapon = findWeapon(req.params.id);
  if (!weapon) {
    return res.status(404).json({ error: weaponNotFound });
  }

  const { fields, error } = readWeaponFields(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  Object.assign(weapon, fields);
  res.json({ data: weapon });
});

app.delete("/api/mhxx/weapons/:id", (req, res) => {
  const weapon = findWeapon(req.params.id);
  if (!weapon) {
    return res.status(404).json({ error: weaponNotFound });
  }

  weapons.splice(weapons.indexOf(weapon), 1);
  res.status(204).end();
});

app.get("/mhxx/quests", (req, res) => {
  res.render("mhxx/quests", { quests });
});

app.get("/mhxx/quests/new", (req, res) => {
  res.render("mhxx/quest_new");
});

app.get("/mhxx/quests/:id", (req, res) => {
  const quest = findQuest(req.params.id);
  if (!quest) {
    return res.status(404).render("mhxx/quest_not_found", { message: questNotFound });
  }

  res.render("mhxx/quest_detail", { quest });
});

app.get("/mhxx/quests/:id/edit", (req, res) => {
  const quest = findQuest(req.params.id);
  if (!quest) {
    return res.status(404).render("mhxx/quest_not_found", { message: questNotFound });
  }

  res.render("mhxx/quest_form", { quest });
});

app.get("/api/mhxx/quests", (req, res) => {
  res.json({ data: quests });
});

app.post("/api/mhxx/quests", parseForm, (req, res) => {
  const { fields, error } = readQuestFields(req.body, "false");
  if (error) {
    return res.status(400).json({ error });
  }

  const quest = { id: nextQuestId, ...fields };
  quests.push(quest);
  nextQuestId += 1;
  res.status(201).json({ data: quest });
});

app.get("/api/mhxx/quests/:id", (req, res) => {
  const quest = findQuest(req.params.id);
  if (!quest) {
    return res.status(404).json({ error: questNotFound });
  }

  res.json({ data: quest });
});

app.put("/api/mhxx/quests/:id", parseForm, (req, res) => {
  const quest = findQuest(req.params.id);
  if (!quest) {
    return res.status(404).json({ error: questNotFound });
  }

  const { fields, error } = readQuestFields(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  Object.assign(quest, fields);
  res.json({ data: quest });
});

app.delete("/api/mhxx/quests/:id", (req, res) => {
  const quest = findQuest(req.params.id);
  if (!quest) {
    return res.status(404).json({ error: questNotFound });
  }

  quests.splice(quests.indexOf(quest), 1);
  res.status(204).end();
});

const port = Number(process.env.MHXX_PORT ?? 8080);
app.listen(port, "127.0.0.1", () => {
  console.log(`MHXX: http://localhost:${port}/mhxx`);
});
