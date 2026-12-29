const sdkSources = {
  sandbox: "https://www.sandbox.paypal.com/web-sdk/v6/core",
  live: "https://www.paypal.com/web-sdk/v6/core",
};
const paypalLocales = { en: "en-US", vi: "en-VN", nl: "nl-NL" };
let sdkPromise;

function loadPayPalSdk(environment) {
  const source = sdkSources[environment];
  if (!source) throw new Error("Invalid PayPal environment.");
  sdkPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    function failed() {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error("PayPal checkout SDK could not be loaded."));
    }
    const timeout = window.setTimeout(failed, 5000);
    script.src = source;
    script.onload = () => {
      if (typeof window.paypal?.createInstance !== "function") return failed();
      window.clearTimeout(timeout);
      resolve(window.paypal);
    };
    script.onerror = failed;
    document.head.append(script);
  }).catch((error) => {
    sdkPromise = undefined;
    throw error;
  });
  return sdkPromise;
}

export async function preparePayPalCheckout(language, currency) {
  const response = await fetch("/donations/paypal/config", { signal: AbortSignal.timeout(5000) });
  if (!response.ok) return null;
  const { clientId, environment } = await response.json();
  const sdk = await loadPayPalSdk(environment);
  const instance = await sdk.createInstance({
    clientId,
    components: ["paypal-payments"],
    locale: paypalLocales[language],
    pageType: "checkout",
  });
  const methods = await instance.findEligibleMethods({ currencyCode: currency });
  return methods.isEligible("paypal") ? instance : null;
}
