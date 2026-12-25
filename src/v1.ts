// The one script a website or app loads: it starts today's theme, if there is
// one. A change here reaches every site that loads it, so one that would break
// them goes in a v2 instead.
import { themes } from "./themes";

const today = new Date();
const theme = themes.find((theme) => theme.runsOn(today));

if (theme) {
  // Not a <style>, which a site's security policy (CSP) can block.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(theme.css);
  document.adoptedStyleSheets.push(sheet);
  theme.start();
}
