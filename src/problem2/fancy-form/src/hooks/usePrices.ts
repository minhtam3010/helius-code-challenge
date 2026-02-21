import { useEffect, useState } from "react";

const PRICES_URL = "https://interview.switcheo.com/prices.json";

export interface PriceInterface {
  currency: string;
  date: string;
  price: number;
}

export const usePrices = () => {
  const [data, setData] = useState<PriceInterface[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchPrices() {
    const response = await fetch(PRICES_URL, {
      method: "GET",
    });

    if (response.ok) {
      try {
        const prices = await response.json();
        setData(prices);
        setLoading(false);
      } catch {}
    }
  }

  useEffect(() => {
    fetchPrices();
  }, []);

  return { data, loading };
};
