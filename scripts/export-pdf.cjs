const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const site = path.resolve(__dirname,"../docs");
const source = process.env.IEO_PREVIEW_URL || pathToFileURL(path.join(site,"index.html")).href;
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
    for (const [view,file] of [["print","lesson-01-ped.pdf"],["answers","lesson-01-answers.pdf"]]) {
      await page.goto(`${source}#${view}`);
      await page.locator(`#content[data-view="${view}"] h1`).waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.pdf({
        path: path.join(site,"pdf",file),
        format: "A4",
        printBackground: true,
        displayHeaderFooter: true,
        margin: {top:"14mm",right:"15mm",bottom:"17mm",left:"15mm"},
        headerTemplate: "<span></span>",
        footerTemplate: `<div style="display:flex;justify-content:space-between;width:100%;margin:0 15mm 3mm;border-top:1px solid #dacfe5;padding-top:6px">${title}${pageNumber}</div>`
      });
      console.log(file);
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode=1; });
