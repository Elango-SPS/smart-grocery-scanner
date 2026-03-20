const { chromium } = require("playwright");

async function scrapePrices(query) {
  const browser = await chromium.launch(); // Open Chrome
  const page = await browser.newPage(); // Open a new Tab

  // 1. Go to the site
  await page.goto(`https://www.bigbasket.com/ps/?q=${query}`);

  // 2. Wait for the items to show up on screen
  await page.waitForSelector("h3.m-0");

  // 3. Pull the data from the page
  const products = await page.evaluate(() => {
    // Find all product containers on the page
    const items = document.querySelectorAll("li.PaginateItems__StyledLi");
    return Array.from(items)
      .slice(0, 5)
      .map((el) => ({
        name: el.querySelector("h3")?.innerText,
        price: el.querySelector("span.PricingText___2_fS_")?.innerText,
      }));
  });

  console.log("Current Prices on BigBasket:", products);
  await browser.close();
}

scrapePrices("Amul Milk");

