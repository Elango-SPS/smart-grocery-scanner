import fs from "fs";

async function buildDashboard() {
  console.log("--- Generating Health Dashboard ---");

  const fileContent = fs.readFileSync("grocery_list.txt", "utf-8");
  const itemsToSearch = fileContent
    .split("\n")
    .map((item) => item.trim())
    .filter((item) => item !== "");

  // 1. We start building our HTML Web Page here!
  let htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Grocery Health Dashboard</title>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; background-color: #f4f7f6; color: #333; }
            h1 { text-align: center; color: #2c3e50; }
            table { width: 100%; border-collapse: collapse; background: white; box-shadow: 0 4px 8px rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden; }
            th, td { padding: 15px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background-color: #34495e; color: white; text-transform: uppercase; font-size: 14px; }
            tr:hover { background-color: #f1f1f1; }
            .badge-ok { background-color: #2ecc71; color: white; padding: 5px 10px; border-radius: 20px; font-weight: bold; font-size: 12px; }
            .badge-warning { background-color: #e74c3c; color: white; padding: 5px 10px; border-radius: 20px; font-weight: bold; font-size: 12px; }
        </style>
    </head>
    <body>
        <h1>🛒 Smart Grocery Scanner</h1>
        <table>
            <tr>
                <th>Search Term</th>
                <th>Product Found</th>
                <th>Brand</th>
                <th>Sugar (g)</th>
                <th>Sodium (g)</th>
                <th>Health Status</th>
            </tr>
    `;

  for (const itemName of itemsToSearch) {
    try {
      const safeSearchTerm = encodeURIComponent(itemName);
      const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${safeSearchTerm}&search_simple=1&action=process&json=1&page_size=1`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.products && data.products.length > 0) {
        const p = data.products[0];
        const name = p.product_name || "Unknown";
        const brand = p.brands || "N/A";

        const nutrition = p.nutriments || {};
        const sodium = parseFloat(nutrition.sodium_100g || 0);
        const sugar = parseFloat(nutrition.sugars_100g || 0);

        let warnings = [];
        if (sugar > 15) warnings.push("HIGH SUGAR");
        if (sodium > 1.5) warnings.push("HIGH SODIUM");

        // 2. Decide which CSS color badge to use
        let statusBadge =
          warnings.length === 0
            ? `<span class="badge-ok">✅ OK</span>`
            : `<span class="badge-warning">⚠️ ${warnings.join(" & ")}</span>`;

        // 3. Add the row to the HTML table
        htmlContent += `
                <tr>
                    <td><b>${itemName}</b></td>
                    <td>${name}</td>
                    <td>${brand}</td>
                    <td>${sugar}g</td>
                    <td>${sodium}g</td>
                    <td>${statusBadge}</td>
                </tr>`;

        console.log(`  Processed: ${name}`);
      } else {
        htmlContent += `<tr><td><b>${itemName}</b></td><td colspan="5">❌ Not found in database</td></tr>`;
      }
    } catch (err) {
      console.log(`  ⚠️ Error for ${itemName}: ${err.message}`);
    }
  }

  // 4. Close the HTML tags and save the file
  htmlContent += `
        </table>
    </body>
    </html>`;

  fs.writeFileSync("dashboard.html", htmlContent);
  console.log(
    "\n🎉 Web Dashboard Generated! Open 'dashboard.html' in your browser.",
  );
}

buildDashboard();
