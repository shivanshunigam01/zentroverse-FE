import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { ZENTRO_PRODUCTS } from "@/data/zentroProducts";

export default function ProductDetail() {
  const { slug } = useParams();
  const product = ZENTRO_PRODUCTS.find((p) => p.key === slug);

  if (!product) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-white px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900">Product not found</h1>
          <Link to="/" className="mt-4 inline-flex items-center gap-2 text-blue-600 hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
        </div>
      </main>
    );
  }

  const Icon = product.icon;
  const suffix = product.name.replace(/^Zentro/i, "");
  const others = ZENTRO_PRODUCTS.filter((p) => p.key !== product.key).slice(0, 4);

  return (
    <main className="min-h-screen bg-white">
      {/* Top bar */}
      <div className="border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" /> Back to Zentroverse
          </Link>
          <Link
            to="/#enquiry"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
          >
            Get a Demo
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.12),transparent_60%)]" />
        <div className="relative max-w-6xl mx-auto px-4 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${product.bg} ${product.color} text-xs font-bold tracking-wider uppercase`}>
              <Sparkles className="h-3.5 w-3.5" />
              {product.tagline}
            </div>
            <h1 className="mt-5 text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900">
              Zentro<span className={product.color}>{suffix.toUpperCase()}</span>
            </h1>
            <p className="mt-4 text-lg text-slate-600 max-w-lg">{product.description}</p>
            {product.scope && (
              <div className="mt-6 p-4 rounded-xl border border-slate-200 bg-slate-50">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Build Scope</div>
                <p className="mt-1.5 text-sm text-slate-700">{product.scope}</p>
              </div>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/#enquiry"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold text-sm shadow-lg shadow-blue-600/20 hover:opacity-95"
              >
                Talk to our team
              </Link>
              <Link
                to="/"
                className="px-5 py-2.5 rounded-full bg-white border border-slate-200 text-slate-800 font-semibold text-sm hover:bg-slate-50"
              >
                Explore ecosystem
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="relative flex items-center justify-center"
          >
            <div className={`absolute inset-0 ${product.bg} blur-3xl opacity-60 rounded-full`} />
            <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-blue-900/10 flex items-center justify-center">
              <div className={`h-32 w-32 md:h-40 md:w-40 rounded-3xl ${product.bg} flex items-center justify-center`}>
                <Icon className={`h-16 w-16 md:h-20 md:w-20 ${product.color}`} strokeWidth={1.8} />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        <div className="text-center mb-10">
          <p className="text-xs font-bold tracking-[0.3em] uppercase text-blue-600">Capabilities</p>
          <h2 className="mt-2 text-3xl md:text-4xl font-bold text-slate-900">Everything {product.name} delivers</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {product.features.map((f, i) => (
            <motion.div
              key={f}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-blue-200 hover:shadow-lg transition-all"
            >
              <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${product.bg}`}>
                <Check className={`h-5 w-5 ${product.color}`} />
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900">{f}</h3>
              <p className="mt-1 text-sm text-slate-500">
                Built-in {f.toLowerCase()} to accelerate your operations.
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Related products */}
      <section className="bg-slate-50 border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-14">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-bold tracking-[0.3em] uppercase text-blue-600">More from Zentroverse</p>
              <h2 className="mt-2 text-2xl md:text-3xl font-bold text-slate-900">Explore related products</h2>
            </div>
            <Link to="/" className="hidden md:inline text-sm font-medium text-blue-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {others.map((p) => {
              const PIcon = p.icon;
              const psuf = p.name.replace(/^Zentro/i, "");
              return (
                <Link
                  key={p.key}
                  to={`/products/${p.key}`}
                  className="group p-5 rounded-2xl border border-slate-200 bg-white hover:-translate-y-1 hover:shadow-xl transition-all"
                >
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${p.bg}`}>
                    <PIcon className={`h-5 w-5 ${p.color}`} />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    Zentro<span className={p.color}>{psuf.toUpperCase()}</span>
                  </h3>
                  <p className="mt-1 text-sm text-slate-500 line-clamp-2">{p.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
