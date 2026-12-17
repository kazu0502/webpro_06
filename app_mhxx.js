"use strict";

const path = require("node:path");
const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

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

const monsterNotFound = "指定されたモンスターは見つかりません。";

function findMonster(id) {
  return monsters.find(monster => String(monster.id) === id);
}

app.get("/mhxx/monsters", (req, res) => {
  res.render("mhxx/monsters", { monsters });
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
