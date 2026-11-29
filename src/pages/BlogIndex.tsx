import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/data/blogPosts";
import { BLOG_CATEGORIES } from "@/data/homeContent";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SeoHead } from "@/components/seo/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/schemaBuilders";
import { BRAND_TAGLINE } from "@/data/seoContent";
import { UNSPLASH } from "@/data/unsplashImages";
import { MotionHeroIntro, PageHeroMedia } from "@/components/marketing/PageHeroMedia";

export default function BlogIndex() {
  return (
    <>
      <SeoHead
        title="Blog & Insights | Zentroverse — Digital Marketing, AI, CRM & Business Growth"
        description={`Expert articles on digital marketing, automation, AI, dealer development and network expansion. ${BRAND_TAGLINE}`}
        path="/blogs"
      />
      <JsonLd data={breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blogs" },
      ])} />

      <main className="min-h-screen bg-background">
        <Navbar />

        <PageHeroMedia image={UNSPLASH.blogInsights} imageAlt="Business insights and digital marketing">
          <MotionHeroIntro>
            <div className="max-w-3xl">
              <h1 className="text-3xl md:text-5xl font-extrabold mb-4">Blogs & Insights</h1>
              <p className="text-muted-foreground text-lg max-w-2xl mb-4">
                Articles on digital marketing, automation, AI and business growth for dealerships, MSMEs and
                enterprise teams in India.
              </p>
              <div className="flex flex-wrap gap-2">
                {BLOG_CATEGORIES.slice(0, 6).map((cat) => (
                  <span key={cat} className="px-3 py-1.5 rounded-full text-xs font-semibold bg-background/80 border border-border">
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </MotionHeroIntro>
        </PageHeroMedia>

        <section className="py-16 container">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {BLOG_POSTS.map((post, i) => (
              <motion.div
                key={post.slug}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  to={`/blogs/${post.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-border bg-card overflow-hidden shadow-card hover:shadow-elegant hover:-translate-y-1 transition-all"
                >
                  {post.coverImage ? (
                    <div className="aspect-[16/10] overflow-hidden bg-muted">
                      <img
                        src={post.coverImage}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  ) : null}
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-primary mb-3">
                      <BookOpen className="h-3.5 w-3.5" />
                      {post.category}
                    </div>
                    <h2 className="text-base font-extrabold mb-2 group-hover:text-primary transition-colors leading-snug">
                      {post.title}
                    </h2>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3 flex-1">{post.excerpt}</p>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-primary">
                      Read article <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        <Footer />
        <WhatsAppButton />
      </main>
    </>
  );
}