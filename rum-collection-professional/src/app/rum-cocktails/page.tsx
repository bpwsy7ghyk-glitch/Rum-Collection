import CocktailLibrary from "./cocktail-library";
import SiteHeader from "@/components/site-header";
export const metadata = { title: "Rum Cocktails | Rum Collection", description: "Classic rum cocktail recipes, documented ratios, techniques and rum pairing guidance." };
export default function RumCocktailsPage() {
  return <main className="shell catalogue-shell"><SiteHeader active="/rum-cocktails" /><section className="catalogue-intro"><div className="kicker">Recipes · History · Rum pairing</div><h1>Rum Cocktails.</h1><p className="lead">A reference library for classic rum drinks, modern interpretations and the styles of rum that shape each recipe. Classic specifications and adaptations are clearly distinguished.</p></section><CocktailLibrary /><footer className="footer">RUM COLLECTION · Cocktail recipes are reference starting points; measure responsibly.</footer></main>;
}
