// Run once from the project root:  node add-role-guard.js
// It does three things to every page in src/pages/admin, guard and resident:
//   1. adds the role guard script (and config.js if the page has none)
//   2. fixes admin sidebar links that point to ../guard/visitors-inside.html
//   3. fixes absolute links (/src/pages/...) that break on GitHub Pages
const fs = require("fs");
const path = require("path");

const pagesDir = path.join(__dirname, "src", "pages");
const folders = ["admin", "guard", "resident", "super-admin"];
const folders = ["admin", "guard", "resident"];
let changedCount = 0;

for (const folder of folders) {
  const dir = path.join(pagesDir, folder);
  if (!fs.existsSync(dir)) continue;

  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith(".html")) continue;
    const full = path.join(dir, file);
    const original = fs.readFileSync(full, "utf8");
    let html = original;
    const notes = [];

    if (!html.includes("role-guard.js")) {
      let tags = "";
      if (!html.includes("js/config.js")) tags += '  <script src="../../js/config.js"></script>\n';
      tags += '  <script src="../../js/services/role-guard.js"></script>\n';
      html = html.replace(/<\/head>/i, tags + "</head>");
      notes.push("role guard added");
    }

    if (folder === "admin" && html.includes("../guard/visitors-inside.html")) {
      html = html.split("../guard/visitors-inside.html").join("./visitors-inside.html");
      notes.push("visitors inside link fixed");
    }

    if (html.includes('href="/src/pages/')) {
      html = html.replace(/href="\/src\/pages\/([a-z]+)\//g, 'href="../$1/');
      notes.push("absolute links fixed");
    }

    if (html !== original) {
      fs.writeFileSync(full, html, "utf8");
      changedCount++;
      console.log("Updated  " + folder + "/" + file + "  (" + notes.join(", ") + ")");
    } else {
      console.log("No change " + folder + "/" + file);
    }
  }
}
console.log("\nDone. " + changedCount + " file(s) updated.");
