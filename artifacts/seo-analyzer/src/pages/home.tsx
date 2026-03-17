import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Info,
  ChevronRight,
  Code,
  LayoutTemplate,
  MessageSquare,
  Globe,
  Twitter,
  Facebook
} from "lucide-react";

import { useAnalyzeSeo } from "@workspace/api-client-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";

import { SeoScoreRing } from "@/components/seo-score-ring";
import { GoogleSearchPreview, TwitterCardPreview, FacebookLinkPreview } from "@/components/seo-previews";

const formSchema = z.object({
  url: z.string().min(1, "Please enter a URL").transform((val) => {
    const trimmed = val.trim();
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      return "https://" + trimmed;
    }
    return trimmed;
  }).pipe(z.string().url("Please enter a valid URL (e.g. example.com)"))
});

type FormValues = z.infer<typeof formSchema>;

async function fetchHtmlViaProxy(url: string): Promise<string> {
  const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
  const response = await fetch(proxyUrl);
  if (!response.ok) {
    throw new Error(`Proxy request failed: ${response.status}`);
  }
  const data = await response.json() as { contents: string; status: { http_code: number } };
  if (!data.contents) {
    throw new Error("No content returned from proxy");
  }
  return data.contents;
}

export default function Home() {
  const { toast } = useToast();
  const [analyzedUrl, setAnalyzedUrl] = useState<string | null>(null);
  const [fetchStatus, setFetchStatus] = useState<string>("");
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { url: "" }
  });

  const analyzeMutation = useAnalyzeSeo({
    mutation: {
      onSuccess: (data) => {
        setAnalyzedUrl(data.url);
        setFetchStatus("");
        toast({
          title: "Analysis Complete",
          description: `Successfully analyzed ${data.url}`,
        });
      },
      onError: (error) => {
        setFetchStatus("");
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: (error as Error).message || "Could not analyze the provided URL. Please try again.",
        });
      }
    }
  });

  const [isFetchingHtml, setIsFetchingHtml] = useState(false);

  const onSubmit = async (values: FormValues) => {
    const url = values.url;
    setIsFetchingHtml(true);
    setFetchStatus("Fetching page HTML...");
    
    let html: string;
    try {
      html = await fetchHtmlViaProxy(url);
    } catch (err) {
      setIsFetchingHtml(false);
      setFetchStatus("");
      toast({
        variant: "destructive",
        title: "Could Not Fetch URL",
        description: `Failed to fetch the page. Please check the URL and try again. Some sites block external access.`,
      });
      return;
    }
    
    setIsFetchingHtml(false);
    setFetchStatus("Analyzing meta tags...");
    analyzeMutation.mutate({ data: { url, html } });
  };

  const data = analyzeMutation.data;
  const isPending = analyzeMutation.isPending || isFetchingHtml;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "good": return <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />;
      case "warning": return <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />;
      case "missing": return <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />;
      default: return <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "good": return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200">Good</Badge>;
      case "warning": return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200">Warning</Badge>;
      case "missing": return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-rose-200">Missing</Badge>;
      default: return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200">Info</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24">
      {/* Hero Section */}
      <div className="relative bg-white border-b border-border/60 overflow-hidden shadow-sm">
        <div className="absolute inset-0 pointer-events-none">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            className="w-full h-full object-cover opacity-[0.15] mix-blend-multiply" 
            alt="Background" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/80 to-white" />
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 py-20 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6 border border-primary/20">
              <Globe className="w-4 h-4" />
              <span>SEO Meta Tag Analyzer</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-extrabold text-slate-900 tracking-tight mb-6">
              See How Your Website Appears Across the Web
            </h1>
            <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Instantly fetch, analyze, and preview your site's meta tags. Improve your search engine rankings and social media click-through rates.
            </p>

            <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-2xl mx-auto relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-blue-400/30 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-500" />
              <div className="relative flex flex-col sm:flex-row gap-3 bg-white p-2 rounded-xl border shadow-lg shadow-black/5">
                <div className="relative flex-1 flex items-center">
                  <Search className="absolute left-4 w-5 h-5 text-slate-400" />
                  <Input
                    {...form.register("url")}
                    className="w-full border-0 focus-visible:ring-0 text-base pl-12 py-6 bg-transparent shadow-none"
                    placeholder="https://your-website.com"
                    autoComplete="off"
                    disabled={isPending}
                  />
                </div>
                <Button 
                  type="submit" 
                  size="lg" 
                  disabled={isPending}
                  className="py-6 px-8 rounded-lg font-semibold text-base bg-primary hover:bg-primary/90 transition-all shadow-md shadow-primary/20 disabled:opacity-70"
                >
                  {isPending ? "Analyzing..." : "Analyze URL"}
                </Button>
              </div>
              {form.formState.errors.url && (
                <p className="text-rose-500 text-sm mt-3 text-left pl-4 font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  {form.formState.errors.url.message}
                </p>
              )}
            </form>
          </motion.div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 pt-12">
        <AnimatePresence mode="wait">
          {isPending && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="relative w-24 h-24 mb-8">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                <Search className="absolute inset-0 m-auto text-primary animate-pulse" size={32} />
              </div>
              <h2 className="text-2xl font-display font-semibold text-slate-800 mb-2">Analyzing your website...</h2>
              <p className="text-slate-500 max-w-md text-center">
                {fetchStatus || "Fetching HTML, parsing meta tags, and calculating your overall SEO score."}
              </p>
            </motion.div>
          )}

          {!isPending && data && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, staggerChildren: 0.1 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              
              {/* Left Column: Score & Categories */}
              <div className="lg:col-span-5 space-y-8">
                <Card className="border-border/60 shadow-sm overflow-hidden bg-white hover-elevate">
                  <div className="h-2 bg-gradient-to-r from-primary to-blue-400 w-full" />
                  <CardHeader className="text-center pb-2">
                    <CardTitle className="font-display text-xl text-slate-800">Overall SEO Score</CardTitle>
                    <CardDescription>Based on {data.categories.length} categories analyzed</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center justify-center pb-8 pt-4">
                    <SeoScoreRing score={data.overallScore} maxScore={data.maxScore} />
                    
                    <div className="flex items-center gap-4 mt-8 w-full justify-center px-4">
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500"/> <span className="text-xs font-medium text-slate-600">Good (80+)</span></div>
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-500"/> <span className="text-xs font-medium text-slate-600">Fair (50-79)</span></div>
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500"/> <span className="text-xs font-medium text-slate-600">Poor (&lt;50)</span></div>
                    </div>
                  </CardContent>
                </Card>

                <div>
                  <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2 text-slate-800">
                    <LayoutTemplate className="w-5 h-5 text-primary" />
                    Detailed Breakdown
                  </h3>
                  <Accordion type="multiple" defaultValue={["cat-0"]} className="w-full space-y-3">
                    {data.categories.map((cat, i) => (
                      <AccordionItem key={i} value={`cat-${i}`} className="bg-white border border-border/60 rounded-xl px-2 shadow-sm data-[state=open]:shadow-md transition-all">
                        <AccordionTrigger className="hover:no-underline py-4 px-2">
                          <div className="flex items-center justify-between w-full pr-4">
                            <div className="flex flex-col items-start text-left">
                              <span className="font-semibold text-slate-800">{cat.name}</span>
                              <span className="text-xs text-slate-500 mt-0.5">{cat.tags.length} checks</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{ 
                                    width: `${Math.min(100, (cat.score / cat.maxScore) * 100)}%`,
                                    backgroundColor: (cat.score / cat.maxScore) >= 0.8 ? '#10b981' : (cat.score / cat.maxScore) >= 0.5 ? '#f59e0b' : '#f43f5e'
                                  }}
                                />
                              </div>
                              <span className="text-sm font-bold text-slate-700 w-8 text-right">{cat.score}</span>
                              <span className="text-xs text-slate-400">/ {cat.maxScore}</span>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-2 pb-4">
                          <div className="flex flex-col gap-3 pt-2">
                            {cat.tags.map((tag, j) => (
                              <div key={j} className="flex gap-3 items-start p-3 rounded-lg bg-slate-50 border border-slate-100/80">
                                {getStatusIcon(tag.status)}
                                <div className="flex-1 space-y-1.5 min-w-0">
                                  <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <span className="font-semibold text-sm text-slate-800">{tag.name}</span>
                                    <div className="flex items-center gap-2">
                                      {tag.characterCount !== undefined && tag.minLength !== undefined && (
                                        <span className="text-xs text-slate-400">{tag.characterCount} chars</span>
                                      )}
                                      {getStatusBadge(tag.status)}
                                    </div>
                                  </div>
                                  {tag.value ? (
                                    <p className="text-slate-600 break-words font-mono bg-white p-1.5 border border-slate-200 rounded text-[12px] leading-relaxed">{tag.value}</p>
                                  ) : (
                                    <p className="text-sm italic text-slate-400">Not provided</p>
                                  )}
                                  {tag.feedback && (
                                    <p className="text-xs font-medium text-slate-500 bg-slate-100 inline-block px-2 py-1 rounded mt-1">
                                      {tag.feedback}
                                    </p>
                                  )}
                                  {tag.minLength !== undefined && tag.maxLength !== undefined && (
                                    <div className="flex gap-3 text-xs text-slate-400 mt-1">
                                      <span>Recommended: {tag.minLength}–{tag.maxLength} chars</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </div>

              {/* Right Column: Previews & Raw Tags */}
              <div className="lg:col-span-7 space-y-8">
                
                <Card className="border-border/60 shadow-sm bg-white pt-2">
                  <CardHeader className="pb-0">
                    <CardTitle className="font-display text-xl text-slate-800 flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-primary" />
                      Visual Previews
                    </CardTitle>
                    <CardDescription>How {analyzedUrl} appears on platforms</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <Tabs defaultValue="google" className="w-full">
                      <TabsList className="w-full grid grid-cols-3 mb-6 bg-slate-100 p-1 rounded-xl">
                        <TabsTrigger value="google" className="rounded-lg data-[state=active]:shadow-sm text-sm">
                          <Search className="w-4 h-4 mr-2 hidden sm:inline" /> Google
                        </TabsTrigger>
                        <TabsTrigger value="twitter" className="rounded-lg data-[state=active]:shadow-sm text-sm">
                          <Twitter className="w-4 h-4 mr-2 hidden sm:inline" /> Twitter / X
                        </TabsTrigger>
                        <TabsTrigger value="facebook" className="rounded-lg data-[state=active]:shadow-sm text-sm">
                          <Facebook className="w-4 h-4 mr-2 hidden sm:inline" /> Facebook
                        </TabsTrigger>
                      </TabsList>
                      
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 sm:p-8 min-h-[300px] flex items-center justify-center">
                        <TabsContent value="google" className="w-full m-0">
                          <GoogleSearchPreview preview={data.googlePreview} />
                        </TabsContent>
                        
                        <TabsContent value="twitter" className="w-full m-0">
                          <TwitterCardPreview preview={data.twitterPreview} />
                        </TabsContent>
                        
                        <TabsContent value="facebook" className="w-full m-0">
                          <FacebookLinkPreview preview={data.facebookPreview} />
                        </TabsContent>
                      </div>
                    </Tabs>
                  </CardContent>
                </Card>

                <Collapsible className="w-full">
                  <Card className="border-border/60 shadow-sm bg-white overflow-hidden">
                    <CollapsibleTrigger className="w-full flex items-center justify-between p-6 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                          <Code className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col items-start text-left">
                          <h3 className="font-display font-semibold text-slate-800">Raw Meta Tags</h3>
                          <p className="text-sm text-slate-500">{Object.keys(data.rawTags).length} tags extracted from source</p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 transition-transform duration-200 [[data-state=open]_&]:rotate-90" />
                    </CollapsibleTrigger>
                    
                    <CollapsibleContent>
                      <div className="px-6 pb-6">
                        <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto border border-slate-800 shadow-inner">
                          <table className="w-full text-xs font-mono">
                            <tbody>
                              {Object.entries(data.rawTags).map(([key, value]) => (
                                <tr key={key} className="border-b border-slate-800/50 last:border-0">
                                  <td className="text-blue-400 pr-6 py-1.5 whitespace-nowrap align-top w-40 truncate max-w-[140px]">{key}</td>
                                  <td className="text-slate-300 py-1.5 break-all">{value}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>

              </div>
            </motion.div>
          )}

          {!isPending && !data && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 text-center"
            >
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <Globe className="w-10 h-10 text-slate-300" />
              </div>
              <h2 className="text-xl font-display font-semibold text-slate-700 mb-2">Ready to Analyze</h2>
              <p className="text-slate-500 max-w-sm">Enter any website URL above to generate a comprehensive SEO and social sharing report with visual previews.</p>
              
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
                {[
                  { icon: <Search className="w-5 h-5" />, label: "Google Preview", desc: "See your search result appearance" },
                  { icon: <Twitter className="w-5 h-5" />, label: "Twitter Card", desc: "Preview your social sharing card" },
                  { icon: <Facebook className="w-5 h-5" />, label: "Facebook Link", desc: "See your Open Graph preview" },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col items-center p-4 bg-white rounded-xl border border-border/60 shadow-sm gap-3">
                    <div className="p-2.5 bg-primary/10 text-primary rounded-lg">{item.icon}</div>
                    <div>
                      <p className="font-semibold text-sm text-slate-800">{item.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
