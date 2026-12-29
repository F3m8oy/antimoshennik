import { createAvatar } from "@dicebear/core";
import * as adventurer from "@dicebear/adventurer";
import fs from "node:fs";
fs.mkdirSync("public/avatars", { recursive: true });
for (let i = 0; i < 24; i++) {
  const avatar = createAvatar(adventurer, {
    seed: ["Mimi", "Sasha", "Bella", "Alex", "Tigger"][i] ?? "Bdi" + i,
    backgroundColor: [
      ["ffdeb7", "c1ddfa", "ffd0cf", "c3ebdc", "fcde9d", "dfdffb"][i % 6],
    ],
    skinColor: ["f2d3b1"],
    hairColor: [["6a3620", "452b22", "cb6738", "28150a"][i % 4]],
    scale: 110,
  });
  fs.writeFileSync("public/avatars/" + i + ".svg", avatar.toString());
}
