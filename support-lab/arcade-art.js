(function () {
  "use strict";

  function block(ctx, color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function wall(ctx, upper, lower) {
    block(ctx, upper, 0, 0, 480, 232);
    block(ctx, lower, 0, 38, 480, 166);
    block(ctx, "#121b2a", 0, 206, 480, 26);
  }

  function label(ctx, text, x, y, color) {
    ctx.font = "bold 10px monospace";
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  const scenes = {
    archive(ctx) {
      wall(ctx, "#2b1b26", "#60443f");
      for (let x = 16; x < 440; x += 108) {
        block(ctx, "#3c2a33", x, 60, 90, 132);
        for (let y = 87; y < 187; y += 33) {
          block(ctx, "#a97c60", x + 4, y, 82, 5);
          for (let i = 0; i < 7; i++) {
            const h = 10 + (i * 3 + x) % 12;
            block(ctx, ["#ecc078", "#ac667b", "#73a4a4"][i % 3], x + 9 + i * 10, y - h, 7, h);
          }
        }
      }
      label(ctx, "MAIL ARCHIVE", 18, 25, "#ffd293");
    },
    directory(ctx) {
      wall(ctx, "#0d2734", "#154653");
      for (let x = 8; x < 480; x += 38) {
        block(ctx, "#204f5c", x, 41, 2, 143);
        block(ctx, "#247989", x + 3, 47, 24, 2);
      }
      block(ctx, "#092739", 135, 152, 135, 80);
      for (let y = 158; y < 232; y += 13) block(ctx, "#1b465b", 145, y, 115, 2);
      block(ctx, "#2a7680", 96, 113, 39, 55);
      block(ctx, "#143b4c", 101, 118, 29, 45);
      label(ctx, "ID", 107, 136, "#87fbe1");
      label(ctx, "ACCOUNT DIRECTORY", 16, 25, "#87fbe1");
    },
    racks(ctx) {
      wall(ctx, "#172534", "#373e46");
      for (let x = 11; x < 470; x += 61) {
        if (x > 120 && x < 193) continue;
        block(ctx, "#142734", x, 48, 51, 151);
        for (let y = 59; y < 195; y += 16) {
          block(ctx, "#465d67", x + 4, y, 43, 11);
          block(ctx, "#18333d", x + 9, y + 3, 21, 2);
          block(ctx, y % 3 === 0 ? "#ff8975" : "#8bc998", x + 36, y + 3, 5, 2);
        }
      }
      block(ctx, "#c48b4a", 146, 83, 3, 120);
      block(ctx, "#c48b4a", 186, 83, 3, 120);
      label(ctx, "SERVICE LIFT", 133, 75, "#ffd26e");
      label(ctx, "BACKUP SYSTEMS", 16, 25, "#ffd26e");
    },
    replication(ctx) {
      wall(ctx, "#13213d", "#213a61");
      for (let y = 55; y < 210; y += 23) block(ctx, "#304c6d", 0, y, 480, 2);
      for (let x = 30; x < 480; x += 46) block(ctx, "#345875", x, 39, 3, 165);
      block(ctx, "#59b4c8", 59, 97, 381, 4);
      block(ctx, "#98a3d5", 59, 183, 381, 3);
      label(ctx, "C: UPPER LINE", 155, 90, "#7cf0ff");
      label(ctx, "D: LOWER BAY", 148, 178, "#dfd5ff");
      label(ctx, "REPLICATION", 16, 25, "#7cf0ff");
    },
    workshop(ctx) {
      wall(ctx, "#40264d", "#635271");
      for (let x = 20; x < 410; x += 140) {
        block(ctx, "#4c3655", x, 48, 112, 104);
        for (let y = 62; y < 144; y += 14) {
          for (let i = 0; i < 7; i++) block(ctx, "#836987", x + 8 + i * 14, y, 3, 3);
        }
      }
      block(ctx, "#b987a8", 32, 191, 414, 7);
      block(ctx, "#a277b4", 376, 170, 48, 5);
      block(ctx, "#dba5d2", 384, 175, 5, 28);
      block(ctx, "#dba5d2", 413, 175, 5, 28);
      label(ctx, "TEST BENCH", 368, 156, "#f8dfec");
      label(ctx, "POS WORKSHOP", 16, 25, "#f5b4dd");
    },
    rooftop(ctx) {
      block(ctx, "#3678a6", 0, 0, 480, 232);
      block(ctx, "#65a3c4", 0, 90, 480, 142);
      block(ctx, "#9fd0d7", 0, 157, 480, 75);
      block(ctx, "#ffe2a2", 63, 24, 44, 40);
      for (const [x, y, width] of [[126, 28, 70], [244, 73, 85], [15, 111, 55], [343, 111, 100]]) {
        block(ctx, "#c9e4e7", x, y + 10, width, 12);
        block(ctx, "#c9e4e7", x + 12, y, width - 24, 11);
      }
      for (let x = 0; x < 480; x += 61) {
        const top = 148 + (x * 7) % 56;
        block(ctx, "#376780", x, top, 52, 232 - top);
        for (let y = top + 8; y < 226; y += 13) block(ctx, "#79aab8", x + 9, y, 27, 3);
      }
    },
    vault(ctx) {
      wall(ctx, "#242138", "#474051");
      for (let y = 44; y < 205; y += 24) {
        for (let x = (y % 5) * 6; x < 480; x += 44) block(ctx, "#50495b", x, y, 40, 18);
      }
      for (const [x, y] of [[61, 129], [182, 78], [288, 44], [400, 100]]) {
        block(ctx, "#25334a", x, y, 61, 69);
        for (let i = 0; i < 3; i++) {
          block(ctx, "#876844", x + 5, y + 4 + i * 21, 51, 17);
          block(ctx, "#d5b878", x + 25, y + 9 + i * 21, 13, 4);
        }
      }
      label(ctx, "PDF VAULT", 16, 25, "#ffe6a3");
    },
    handover(ctx) {
      wall(ctx, "#252046", "#3a365d");
      block(ctx, "#141a35", 26, 49, 114, 89);
      block(ctx, "#d7cbec", 46, 62, 61, 60);
      block(ctx, "#6f6399", 75, 70, 3, 24);
      block(ctx, "#6f6399", 77, 91, 15, 3);
      for (const [x, y, w] of [[166, 71, 81], [282, 49, 111], [343, 124, 102]]) {
        block(ctx, "#534f80", x, y, w, 25);
        block(ctx, "#534f80", x + 9, y + 24, 9, 8);
        block(ctx, "#a28ac7", x + 10, y + 8, w - 21, 3);
        block(ctx, "#8069a5", x + 10, y + 15, w - 33, 3);
      }
      label(ctx, "SHIFT HANDOVER", 16, 25, "#d7b4ff");
    }
  };

  function backdrop(room, width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    scenes[room.scene](canvas.getContext("2d"));
    return canvas;
  }

  window.SupportLabArcadeArt = { backdrop };
})();
