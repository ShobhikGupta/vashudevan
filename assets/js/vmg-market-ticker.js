/* One canonical TradingView ticker for Home and Products. Preserve vendor attribution and native scrolling. */
(function(){
 'use strict';
 const markup="<div class=\"market-ticker-widget\">\n          <div class=\"tradingview-widget-container market-ticker-tradingview\">\n            <div class=\"tradingview-widget-container__widget\">\n              <div class=\"market-ticker-fallback\">Market data temporarily unavailable.</div>\n            </div>\n            <div class=\"tradingview-widget-copyright\"><a href=\"https://www.tradingview.com/markets/?utm_source=www.vashudevanmetglobal.com&amp;utm_medium=widget_new&amp;utm_campaign=ticker-tape\" rel=\"noopener nofollow\" target=\"_blank\"><span class=\"blue-text\">Ticker tape</span></a><span class=\"trademark\"> by TradingView</span></div>\n            \n          </div>\n          <a class=\"market-ticker-link\" href=\"/market/\" aria-label=\"View market prices\">\n            <span class=\"market-ticker-link-full\">View Market</span>\n            <span class=\"market-ticker-link-arrow\" aria-hidden=\"true\">→</span>\n          </a>\n        </div>";
 const settings={
  "symbols": [
    {
      "description": "Aluminium",
      "proName": "CAPITALCOM:ALUMINUM"
    },
    {
      "description": "Copper",
      "proName": "CAPITALCOM:MCU3"
    },
    {
      "description": "Zinc",
      "proName": "PEPPERSTONE:ZINC"
    },
    {
      "description": "Nickel",
      "proName": "PEPPERSTONE:NICKEL"
    },
    {
      "description": "Lead",
      "proName": "CAPITALCOM:LEAD"
    },
    {
      "description": "Iron Ore",
      "proName": "CAPITALCOM:TSI"
    },
    {
      "description": "Gold",
      "proName": "CAPITALCOM:XAUUSD"
    },
    {
      "description": "Silver",
      "proName": "CAPITALCOM:XAGUSD"
    },
    {
      "description": "Platinum",
      "proName": "PEPPERSTONE:XPTUSD"
    },
    {
      "description": "USD/INR",
      "proName": "FX_IDC:USDINR"
    },
    {
      "description": "GBP/INR",
      "proName": "FX_IDC:GBPINR"
    },
    {
      "description": "EUR/INR",
      "proName": "FX_IDC:EURINR"
    }
  ],
  "showSymbolLogo": false,
  "colorTheme": "light",
  "isTransparent": true,
  "displayMode": "compact",
  "locale": "en"
};
 document.querySelectorAll('[data-vmg-market-ticker]').forEach(function(mount){
  if(mount.dataset.vmgTickerReady)return;
  mount.dataset.vmgTickerReady='true';
  mount.innerHTML=markup;
  const host=mount.querySelector('.market-ticker-tradingview');
  const script=document.createElement('script');
  script.type='text/javascript';script.async=true;
  script.src="https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
  script.textContent=JSON.stringify(settings);
  host.appendChild(script);
 });
})();
