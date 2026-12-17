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

let nextMonsterId = Math.max(0, ...monsters.map(monster => monster.id)) + 1;
const requiredMonsterFields = {
  name: "名前",
  species: "種族",
  weakness: "弱点属性",
  habitat: "生息地"
};
const monsterNotFound = "指定されたモンスターは見つかりません。";

function findMonster(id) {
  return monsters.find(monster => String(monster.id) === id);
}

app.get("/mhxx/monsters", (req, res) => {
  res.render("mhxx/monsters", { monsters });
});

app.get("/mhxx/monsters/new", (req, res) => {
  res.render("mhxx/monster_new");
});

app.get("/mhxx/monsters/:id", (req, res) => {
  const monster = findMonster(req.params.id);
  if (!monster) {
    return res.status(404).render("mhxx/monster_not_found", { message: monsterNotFound });
  }

  res.render("mhxx/monster_detail", { monster });
});

app.get("/api/mhxx/monsters", (req, res) => {
  res.json({ data: monsters });
});

app.post("/api/mhxx/monsters", express.urlencoded({ extended: false }), (req, res) => {
  const fields = {};
  for (const [field, label] of Object.entries(requiredMonsterFields)) {
    const value = req.body[field];
    if (typeof value !== "string" || value.trim() === "") {
      return res.status(400).json({ error: `${label}を入力してください。` });
    }
    fields[field] = value.trim();
  }

  const { notes = "" } = req.body;
  if (typeof notes !== "string") {
    return res.status(400).json({ error: "攻略メモは1つの入力欄から送信してください。" });
  }

  const monster = { id: nextMonsterId, ...fields, notes: notes.trim() };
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

app.listen(8080, "127.0.0.1", () => {
  console.log("MHXX: http://localhost:8080/mhxx/monsters");
});
