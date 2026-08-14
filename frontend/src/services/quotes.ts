import { api } from "./api";
import type { Quote } from "@/types/quote";

export async function fetchRandomQuote(): Promise<Quote | null> {
  const { quote } = await api.get<{ quote: Quote | null }>("/quotes/random");
  return quote;
}
