// services/currencyService.js — every Axios call to the exchange rate API lives here.
// Controllers never call Axios directly; they call getKztRates() and convert().
// API: https://www.exchangerate-api.com/docs/free  (open access, no API key needed)

import axios from "axios";

const DEFAULT_BASE_URL = "https://open.er-api.com/v6";
const DEFAULT_TIMEOUT_MS = 5000;
// The API updates rates once a day, so asking it on every page view is wasteful
// and can hit its rate limit. We keep the last answer for one hour.
const CACHE_TTL_MS = 60 * 60 * 1000;
const SUPPORTED = ["KZT", "USD", "EUR"];

const ratesApi = axios.create({
  baseURL: process.env.RATES_API_URL || DEFAULT_BASE_URL,
  timeout: Number(process.env.API_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS,
});

// { rates: { KZT: 1, USD: 0.0021, EUR: 0.0019 }, updatedAt: Date, fetchedAt: number }
let cache = null;

// Turns an Axios error into a short sentence that is safe to show on the page.
// The technical details go to the server console only.
function toUserMessage(error) {
  console.error("[Rates API] request failed:", error.code || "", error.message);

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "The exchange rate service is too slow right now. Amounts are shown without conversion.";
  }
  if (error.response) {
    if (error.response.status === 429) {
      return "Too many requests to the exchange rate service. Please try again later.";
    }
    return "The exchange rate service returned an error. Amounts are shown without conversion.";
  }
  if (error.request) {
    return "Could not connect to the exchange rate service. Check the internet connection.";
  }
  return "Exchange rates are not available right now.";
}

/**
 * Returns rates with KZT as the base: rates.USD = how many US dollars 1 tenge buys.
 * Never throws: if the API fails we return the last known rates (if any) or rates: null,
 * so a page that shows money still works without conversion.
 */
export async function getKztRates() {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return { ...cache, error: null };
  }

  try {
    const response = await ratesApi.get("/latest/KZT");
    const data = response.data;

    // Do not trust the answer blindly: check the fields we are going to use
    const rates = {};
    for (const code of SUPPORTED) {
      const value = data?.rates?.[code];
      if (typeof value !== "number" || value <= 0) {
        throw new Error(`Rate for ${code} is missing in the API answer`);
      }
      rates[code] = value;
    }
    if (data.result !== "success") {
      throw new Error(`API answered with result "${data.result}"`);
    }

    cache = {
      rates,
      updatedAt: new Date(data.time_last_update_unix * 1000),
      fetchedAt: Date.now(),
    };
    return { ...cache, error: null };
  } catch (error) {
    const message = toUserMessage(error);
    if (cache) {
      return { ...cache, error: "Live rates are unavailable, showing the last known rates." };
    }
    return { rates: null, updatedAt: null, error: message };
  }
}

/**
 * Converts an amount between KZT, USD and EUR using rates from getKztRates().
 * Example: convert(100, "USD", "KZT", rates) -> about 47 000.
 * Returns null when rates are not available, so the view can hide the line.
 */
export function convert(amount, from, to, rates) {
  if (!rates || !rates[from] || !rates[to]) return null;
  // First to KZT (the base), then to the target currency
  return (amount / rates[from]) * rates[to];
}
