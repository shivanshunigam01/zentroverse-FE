import { Link, Navigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  type AutomationNavCategory,
  findMenuItem,
  getAutomationTopicCopy,
} from "@/data/automationNav";

const validCategories: AutomationNavCategory[] = [
  "product",
  "features",
  "industries",
  "resources",
  "integrations",
];

const AutomationTopicPage = () => {
  const { category, slug } = useParams<{ category: string; slug: string }>();

  if (!category || !slug || !validCategories.includes(category as AutomationNavCategory)) {
    return <Navigate to="/automation" replace />;
  }

  const cat = category as AutomationNavCategory;
  const item = findMenuItem(cat, slug);
  if (!item) {
    return <Navigate to="/automation" replace />;
  }

  const { title, paragraphs } = getAutomationTopicCopy(cat, slug, item.title);

  return (
    <main className="border-b border-border/80 pb-20 pt-24 md:pt-28">
      <div className="container max-w-3xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
          {cat} / {slug.replace(/-/g, " ")}
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{item.subtitle}</p>

        <div className="automation-panel mt-10 space-y-5 p-6 md:p-8">
          {paragraphs.map((p, i) => (
            <p key={i} className="leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button variant="hero" asChild>
            <Link to="/#contact">Talk to solutions</Link>
          </Button>
          <Button variant="outline" className="border-border/80" asChild>
            <Link to="/automation#pricing">View pricing</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/automation">← Automation hub</Link>
          </Button>
        </div>
      </div>
    </main>
  );
};

export default AutomationTopicPage;
