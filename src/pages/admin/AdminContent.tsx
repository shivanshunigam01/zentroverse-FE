import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { apiUrl } from "@/config/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { MediaUploadField } from "@/components/admin/MediaUploadField";
import { cloudinaryConfigured, saveCms } from "@/lib/cms/cmsApi";
import { DEFAULT_CMS, mergeCms, writeCmsCache } from "@/lib/cms/defaults";
import { CMS_UPDATED_EVENT } from "@/contexts/CmsContext";
import { notifyContactUpdated } from "@/lib/siteContact";
import type { CaseStudy, CmsContent, GalleryItem, ProductDemo, Testimonial } from "@/lib/cms/types";

const uid = () => crypto.randomUUID();

const AdminContent = () => {
  const [cms, setCms] = useState<CmsContent>(DEFAULT_CMS);
  const [saving, setSaving] = useState(false);
  const [cloudOk, setCloudOk] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(apiUrl("/api/cms"))
      .then((r) => r.json())
      .then((d) => setCms(mergeCms(d.cms)))
      .catch(() => setCms(DEFAULT_CMS));
    cloudinaryConfigured().then(setCloudOk);
  }, []);

  const persist = async () => {
    setSaving(true);
    const result = await saveCms(cms);
    setSaving(false);
    if (!result.ok) {
      writeCmsCache(cms);
      notifyContactUpdated();
      window.dispatchEvent(new Event(CMS_UPDATED_EVENT));
      toast({
        title: "Saved locally only",
        description: result.error + " — start the API with npm run dev:api for server sync.",
        variant: "destructive",
      });
      return;
    }
    setCms(mergeCms(result.cms));
    writeCmsCache(result.cms);
    notifyContactUpdated();
    window.dispatchEvent(new Event(CMS_UPDATED_EVENT));
    toast({ title: "Content saved", description: "Website will show updated content." });
  };

  const reset = () => {
    setCms(structuredClone(DEFAULT_CMS));
    toast({ title: "Reset to defaults (not saved yet)" });
  };

  const updateCase = (id: string, patch: Partial<CaseStudy>) =>
    setCms((c) => ({ ...c, caseStudies: c.caseStudies.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));

  const updateTestimonial = (id: string, patch: Partial<Testimonial>) =>
    setCms((c) => ({ ...c, testimonials: c.testimonials.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));

  const updateGallery = (id: string, patch: Partial<GalleryItem>) =>
    setCms((c) => ({ ...c, gallery: c.gallery.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));

  const updateDemo = (id: string, patch: Partial<ProductDemo>) =>
    setCms((c) => ({ ...c, productDemos: c.productDemos.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">Website Content CMS</h1>
          <p className="text-sm text-muted-foreground">
            Manage case studies, gallery, product demos, contact, social links and bank details. Uploads use Cloudinary
            {cloudOk === true ? " (configured ✓)" : cloudOk === false ? " (add env vars to backend)" : ""}.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={persist} disabled={saving}>
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save all"}
          </Button>
          <Button variant="outline" onClick={reset}>Reset</Button>
        </div>
      </div>

      <Tabs defaultValue="company">
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="company">Company & Contact</TabsTrigger>
          <TabsTrigger value="hero">Hero & SEO</TabsTrigger>
          <TabsTrigger value="cases">Case Studies</TabsTrigger>
          <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="demos">Product Demos</TabsTrigger>
          <TabsTrigger value="faqs">FAQs</TabsTrigger>
        </TabsList>

        <TabsContent value="company" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle>Company profile</CardTitle></CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4 max-w-4xl">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Legal name</Label>
                <Input value={cms.company.legalName} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, legalName: e.target.value } }))} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Tagline</Label>
                <Input value={cms.company.tagline} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, tagline: e.target.value } }))} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Address</Label>
                <Textarea rows={3} value={cms.company.address} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, address: e.target.value } }))} />
              </div>
              <div className="space-y-1.5"><Label>GSTIN</Label><Input value={cms.company.gstin} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, gstin: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>Email</Label><Input value={cms.company.email} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, email: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>Website</Label><Input value={cms.company.website} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, website: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>Phone (display)</Label><Input value={cms.company.phone} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, phone: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>WhatsApp number (no +)</Label><Input value={cms.company.whatsappNumber} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, whatsappNumber: e.target.value } }))} /></div>
              <div className="space-y-1.5 sm:col-span-2"><Label>WhatsApp message</Label><Textarea rows={2} value={cms.company.whatsappMessage} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, whatsappMessage: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>Business hours</Label><Input value={cms.company.hours} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, hours: e.target.value } }))} /></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Bank / account details</CardTitle></CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4 max-w-4xl">
              <div className="space-y-1.5"><Label>Bank name</Label><Input value={cms.company.bankName} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, bankName: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>Account name</Label><Input value={cms.company.accountName} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, accountName: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>Account number</Label><Input value={cms.company.accountNumber} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, accountNumber: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>IFSC</Label><Input value={cms.company.ifsc} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, ifsc: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>UPI ID</Label><Input value={cms.company.upi} onChange={(e) => setCms((c) => ({ ...c, company: { ...c.company, upi: e.target.value } }))} /></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Social links</CardTitle></CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4 max-w-4xl">
              {cms.company.social.map((s, i) => (
                <div key={s.platform} className="space-y-1.5">
                  <Label className="capitalize">{s.platform}</Label>
                  <Input
                    placeholder={`https://${s.platform}.com/...`}
                    value={s.url}
                    onChange={(e) => {
                      const social = [...cms.company.social];
                      social[i] = { ...s, url: e.target.value };
                      setCms((c) => ({ ...c, company: { ...c.company, social } }));
                    }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hero" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Homepage hero & meta</CardTitle></CardHeader>
            <CardContent className="grid gap-4 max-w-2xl">
              <div className="space-y-1.5"><Label>Headline</Label><Input value={cms.hero.headline} onChange={(e) => setCms((c) => ({ ...c, hero: { ...c.hero, headline: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>Tagline</Label><Input value={cms.hero.tagline} onChange={(e) => setCms((c) => ({ ...c, hero: { ...c.hero, tagline: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>Subheadline</Label><Textarea rows={3} value={cms.hero.subheadline} onChange={(e) => setCms((c) => ({ ...c, hero: { ...c.hero, subheadline: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>Meta title</Label><Input value={cms.meta.title} onChange={(e) => setCms((c) => ({ ...c, meta: { ...c.meta, title: e.target.value } }))} /></div>
              <div className="space-y-1.5"><Label>Meta description</Label><Textarea rows={2} value={cms.meta.description} onChange={(e) => setCms((c) => ({ ...c, meta: { ...c.meta, description: e.target.value } }))} /></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cases" className="space-y-4 mt-4">
          <Button variant="outline" size="sm" onClick={() => setCms((c) => ({ ...c, caseStudies: [...c.caseStudies, { id: uid(), title: "New case study", problem: "", solution: "", outcome: "", tags: [], imageUrl: "" }] }))}>
            <Plus className="h-4 w-4" /> Add case study
          </Button>
          {cms.caseStudies.map((cs) => (
            <Card key={cs.id}>
              <CardContent className="pt-6 grid gap-4">
                <div className="flex justify-between"><span className="font-bold text-sm">Case study</span><Button variant="ghost" size="sm" onClick={() => setCms((c) => ({ ...c, caseStudies: c.caseStudies.filter((x) => x.id !== cs.id) }))}><Trash2 className="h-4 w-4" /></Button></div>
                <Input placeholder="Title" value={cs.title} onChange={(e) => updateCase(cs.id, { title: e.target.value })} />
                <Textarea placeholder="Problem" value={cs.problem} onChange={(e) => updateCase(cs.id, { problem: e.target.value })} />
                <Textarea placeholder="Solution" value={cs.solution} onChange={(e) => updateCase(cs.id, { solution: e.target.value })} />
                <Textarea placeholder="Outcome" value={cs.outcome} onChange={(e) => updateCase(cs.id, { outcome: e.target.value })} />
                <Input placeholder="Tags (comma separated)" value={cs.tags.join(", ")} onChange={(e) => updateCase(cs.id, { tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) })} />
                <MediaUploadField label="Cover image" value={cs.imageUrl} folder="zentroverse/case-studies" onChange={(url, publicId) => updateCase(cs.id, { imageUrl: url, imagePublicId: publicId })} />
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="testimonials" className="space-y-4 mt-4">
          <Button variant="outline" size="sm" onClick={() => setCms((c) => ({ ...c, testimonials: [...c.testimonials, { id: uid(), quote: "", name: "", company: "", designation: "", rating: 5, mediaType: "video", videoUrl: "", thumbnailUrl: "" }] }))}>
            <Plus className="h-4 w-4" /> Add testimonial
          </Button>
          {cms.testimonials.map((t) => (
            <Card key={t.id}>
              <CardContent className="pt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2 flex justify-between"><span className="font-bold text-sm">Testimonial</span><Button variant="ghost" size="sm" onClick={() => setCms((c) => ({ ...c, testimonials: c.testimonials.filter((x) => x.id !== t.id) }))}><Trash2 className="h-4 w-4" /></Button></div>
                <Textarea className="sm:col-span-2" placeholder="Quote" value={t.quote} onChange={(e) => updateTestimonial(t.id, { quote: e.target.value })} />
                <Input placeholder="Name" value={t.name} onChange={(e) => updateTestimonial(t.id, { name: e.target.value })} />
                <Input placeholder="Designation" value={t.designation} onChange={(e) => updateTestimonial(t.id, { designation: e.target.value })} />
                <Input placeholder="Company" value={t.company} onChange={(e) => updateTestimonial(t.id, { company: e.target.value })} />
                <Input type="number" min={1} max={5} placeholder="Rating" value={t.rating} onChange={(e) => updateTestimonial(t.id, { rating: Number(e.target.value) })} />
                <div className="sm:col-span-2">
                  <MediaUploadField label="Video or image" value={t.videoUrl || t.thumbnailUrl} folder="zentroverse/testimonials" resourceType="auto" onChange={(url) => updateTestimonial(t.id, { videoUrl: url, thumbnailUrl: url })} />
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="gallery" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle>Gallery categories</CardTitle></CardHeader>
            <CardContent>
              <Textarea
                rows={3}
                className="font-mono text-xs"
                value={cms.galleryCategories.join("\n")}
                onChange={(e) => setCms((c) => ({ ...c, galleryCategories: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) }))}
              />
              <p className="text-xs text-muted-foreground mt-2">One category per line</p>
            </CardContent>
          </Card>
          <Button variant="outline" size="sm" onClick={() => setCms((c) => ({ ...c, gallery: [...c.gallery, { id: uid(), category: c.galleryCategories[0] ?? "General", mediaType: "image", url: "", caption: "" }] }))}>
            <Plus className="h-4 w-4" /> Add gallery item
          </Button>
          {cms.gallery.map((g) => (
            <Card key={g.id}>
              <CardContent className="pt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2 flex justify-between"><span className="font-bold text-sm">Gallery item</span><Button variant="ghost" size="sm" onClick={() => setCms((c) => ({ ...c, gallery: c.gallery.filter((x) => x.id !== g.id) }))}><Trash2 className="h-4 w-4" /></Button></div>
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Input list="gallery-cats" value={g.category} onChange={(e) => updateGallery(g.id, { category: e.target.value })} />
                  <datalist id="gallery-cats">{cms.galleryCategories.map((c) => <option key={c} value={c} />)}</datalist>
                </div>
                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={g.mediaType} onChange={(e) => updateGallery(g.id, { mediaType: e.target.value as "image" | "video" })}>
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <MediaUploadField label="Photo / video" value={g.url} folder="zentroverse/gallery" resourceType={g.mediaType === "video" ? "video" : "image"} onChange={(url, publicId) => updateGallery(g.id, { url, publicId })} />
                </div>
                <Input className="sm:col-span-2" placeholder="Caption" value={g.caption ?? ""} onChange={(e) => updateGallery(g.id, { caption: e.target.value })} />
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="demos" className="space-y-4 mt-4">
          <Button variant="outline" size="sm" onClick={() => setCms((c) => ({ ...c, productDemos: [...c.productDemos, { id: uid(), title: "New demo", product: "", mediaType: "video", url: "", caption: "" }] }))}>
            <Plus className="h-4 w-4" /> Add product demo
          </Button>
          {cms.productDemos.map((d) => (
            <Card key={d.id}>
              <CardContent className="pt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2 flex justify-between"><span className="font-bold text-sm">Product demo</span><Button variant="ghost" size="sm" onClick={() => setCms((c) => ({ ...c, productDemos: c.productDemos.filter((x) => x.id !== d.id) }))}><Trash2 className="h-4 w-4" /></Button></div>
                <Input placeholder="Title" value={d.title} onChange={(e) => updateDemo(d.id, { title: e.target.value })} />
                <Input placeholder="Product (e.g. ZentroBOT)" value={d.product ?? ""} onChange={(e) => updateDemo(d.id, { product: e.target.value })} />
                <div className="sm:col-span-2">
                  <MediaUploadField label="Demo video or screenshot" value={d.url} folder="zentroverse/demos" resourceType="auto" onChange={(url, publicId) => updateDemo(d.id, { url, publicId })} />
                </div>
                <Input className="sm:col-span-2" placeholder="Caption" value={d.caption ?? ""} onChange={(e) => updateDemo(d.id, { caption: e.target.value })} />
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="faqs" className="space-y-4 mt-4">
          <Button variant="outline" size="sm" onClick={() => setCms((c) => ({ ...c, faqs: [...c.faqs, { question: "", answer: "" }] }))}>
            <Plus className="h-4 w-4" /> Add FAQ
          </Button>
          {cms.faqs.map((f, i) => (
            <Card key={i}>
              <CardContent className="pt-6 grid gap-4">
                <div className="flex justify-end"><Button variant="ghost" size="sm" onClick={() => setCms((c) => ({ ...c, faqs: c.faqs.filter((_, j) => j !== i) }))}><Trash2 className="h-4 w-4" /></Button></div>
                <Input placeholder="Question" value={f.question} onChange={(e) => { const faqs = [...cms.faqs]; faqs[i] = { ...f, question: e.target.value }; setCms((c) => ({ ...c, faqs })); }} />
                <Textarea placeholder="Answer" value={f.answer} onChange={(e) => { const faqs = [...cms.faqs]; faqs[i] = { ...f, answer: e.target.value }; setCms((c) => ({ ...c, faqs })); }} />
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminContent;

/** @deprecated use getCachedCms from CmsContext */
export const loadCmsContent = () => DEFAULT_CMS;
