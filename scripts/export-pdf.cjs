const path = require("node:path");
const fs = require("node:fs/promises");
const {pathToFileURL} = require("node:url");
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const source = pathToFileURL(path.join(__dirname,"print-layout.html")).href;
const output = path.resolve(__dirname,process.env.IEO_PDF_DIR || "../materials");
const days = process.argv.length > 2 ? process.argv.slice(2).map(Number) : null;
const title = '<span style="font-size:9px;color:#594c68;font-family:Arial,sans-serif">IEO Learning Hub / JUNIOR-HL</span>';
const pageNumber = '<span style="font-size:9px;color:#594c68;font-family:Arial,sans-serif"><span class="pageNumber"></span> / <span class="totalPages"></span></span>';

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE,
    headless: true,
    args: ["--disable-gpu"]
  });
  try {
    const page = await browser.newPage({viewport:{width:1024,height:900}});
    await page.goto(source);
    const published = await page.evaluate(()=>[1,...Object.keys(lessonPacks).map(Number)]);
    for (const day of days ?? published) {
      if (!published.includes(day)) throw new Error(`Lesson ${day} is unpublished.`);
      const number = String(day).padStart(2,"0");
      const folder = path.join(output,`lesson-${number}`);
      await fs.mkdir(folder,{recursive:true});
      for (const view of ["print","answers"]) {
        const file = `lesson-${number}-${view==="answers" ? "answers" : day===1 ? "ped" : "handout"}.pdf`;
        const hash = day===1 ? view : `day/${number}/${view}`;
        await page.goto(`${source}#${hash}`);
        await page.locator(`#content[data-view="${view}"] h1`).first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(async () => {
          const images = [...document.querySelectorAll('#content img')];
          await Promise.all(images.map(image => image.decode()));
        });
        await page.pdf({
          path: path.join(folder,file),
          format: "A4",
          printBackground: true,
          displayHeaderFooter: true,
          margin: {top:"14mm",right:"15mm",bottom:"17mm",left:"15mm"},
          headerTemplate: "<span></span>",
          footerTemplate: `<div style="display:flex;justify-content:space-between;width:100%;margin:0 15mm 3mm;border-top:1px solid #dacfe5;padding-top:6px">${title}${pageNumber}</div>`
        });
        console.log(file);
      }
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode=1; });
