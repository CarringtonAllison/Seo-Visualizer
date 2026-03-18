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

export default function Home() {
  const { toast } = useToast();
  const [analyzedUrl, setAnalyzedUrl] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { url: "" }
  });

  const analyzeMutation = useAnalyzeSeo({
    mutation: {
      onSuccess: (data) => {
        setAnalyzedUrl(data.url);
        toast({
          title: "Analysis Complete",
          description: `Successfully analyzed ${data.url}`,
        });
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: (error as Error).message || "Could not fetch or analyze the provided URL. Please try again.",
        });
      }
    }
  });

  const onSubmit = (values: FormValues) => {
    analyzeMutation.mutate({ data: { url: values.url } });
  };

  const data = analyzeMutation.data;
  const isPending = analyzeMutation.isPending;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "good": return <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 shrink-0 mt-0.5" />;
      case "warning": return <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0 mt-0.5" />;
      case "missing": return <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500 shrink-0 mt-0.5" />;
      default: return <Info className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 shrink-0 mt-0.5" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "good": return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200 text-[11px] px-1.5 py-0.5">Good</Badge>;
      case "warning": return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200 text-[11px] px-1.5 py-0.5">Warning</Badge>;
      case "missing": return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-rose-200 text-[11px] px-1.5 py-0.5">Missing</Badge>;
      default: return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200 text-[11px] px-1.5 py-0.5">Info</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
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
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 py-10 sm:py-16 md:py-20 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary font-medium text-xs sm:text-sm mb-4 sm:mb-6 border border-primary/20">
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>SEO Meta Tag Analyzer</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-extrabold text-slate-900 tracking-tight mb-4 sm:mb-6 leading-tight">
              See How Your Website Appears Across the Web
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mb-7 sm:mb-10 max-w-2xl mx-auto leading-relaxed">
              Fetch, analyze, and preview your site's meta tags. Improve your search rankings and social media click-through rates.
            </p>

            <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-2xl mx-auto relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-blue-400/30 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-500" />
              <div className="relative flex flex-col sm:flex-row gap-2 sm:gap-3 bg-white p-2 rounded-xl border shadow-lg shadow-black/5">
                <div className="relative flex-1 flex items-center">
                  <Search className="absolute left-3 sm:left-4 w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
                  <Input
                    {...form.register("url")}
                    className="w-full border-0 focus-visible:ring-0 text-sm sm:text-base pl-9 sm:pl-12 py-4 sm:py-6 bg-transparent shadow-none"
                    placeholder="https://your-website.com"
                    autoComplete="off"
                    disabled={isPending}
                    type="url"
                    inputMode="url"
                  />
                </div>
                <Button 
                  type="submit" 
                  size="lg" 
                  disabled={isPending}
                  className="py-4 sm:py-6 px-6 sm:px-8 rounded-lg font-semibold text-sm sm:text-base bg-primary hover:bg-primary/90 transition-all shadow-md shadow-primary/20 disabled:opacity-70 w-full sm:w-auto"
                >
                  {isPending ? "Analyzing..." : "Analyze URL"}
                </Button>
              </div>
              {form.formState.errors.url && (
                <p className="text-rose-500 text-xs sm:text-sm mt-2 sm:mt-3 text-left pl-3 sm:pl-4 font-medium flex items-center gap-1.5 sm:gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  {form.formState.errors.url.message}
                </p>
              )}
            </form>
          </motion.div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-6 sm:pt-10 lg:pt-12">
        <AnimatePresence mode="wait">
          {isPending && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16 sm:py-20"
            >
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 mb-6 sm:mb-8">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                <Search className="absolute inset-0 m-auto text-primary animate-pulse" size={26} />
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-semibold text-slate-800 mb-2">Analyzing your website...</h2>
              <p className="text-slate-500 max-w-sm text-center text-sm sm:text-base px-4">
                Fetching HTML, parsing meta tags, and calculating your SEO score.
              </p>
            </motion.div>
          )}

          {!isPending && data && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8"
            >
              
              {/* Left Column: Score & Categories */}
              <div className="lg:col-span-5 space-y-5 sm:space-y-8">
                <Card className="border-border/60 shadow-sm overflow-hidden bg-white">
                  <div className="h-1.5 sm:h-2 bg-gradient-to-r from-primary to-blue-400 w-full" />
                  <CardHeader className="text-center pb-2 px-4 sm:px-6 pt-4 sm:pt-6">
                    <CardTitle className="font-display text-lg sm:text-xl text-slate-800">Overall SEO Score</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">Based on {data.categories.length} categories analyzed</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center justify-center pb-6 sm:pb-8 pt-2 sm:pt-4 px-4 sm:px-6">
                    <SeoScoreRing score={data.overallScore} maxScore={data.maxScore} />
                    
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-5 sm:mt-8 w-full justify-center px-2">
                      <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"/> <span className="text-xs font-medium text-slate-600">Good (80+)</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"/> <span className="text-xs font-medium text-slate-600">Fair (50–79)</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0"/> <span className="text-xs font-medium text-slate-600">Poor (&lt;50)</span></div>
                    </div>
                  </CardContent>
                </Card>

                <div>
                  <h3 className="text-base sm:text-lg font-display font-bold mb-3 sm:mb-4 flex items-center gap-2 text-slate-800">
                    <LayoutTemplate className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                    Detailed Breakdown
                  </h3>
                  <Accordion type="multiple" defaultValue={["cat-0"]} className="w-full space-y-2 sm:space-y-3">
                    {data.categories.map((cat, i) => (
                      <AccordionItem key={i} value={`cat-${i}`} className="bg-white border border-border/60 rounded-xl px-1 sm:px-2 shadow-sm data-[state=open]:shadow-md transition-all">
                        <AccordionTrigger className="hover:no-underline py-3 sm:py-4 px-2 sm:px-3">
                          <div className="flex items-center justify-between w-full pr-2">
                            <div className="flex flex-col items-start text-left min-w-0 mr-2">
                              <span className="font-semibold text-sm text-slate-800 truncate">{cat.name}</span>
                              <span className="text-xs text-slate-500 mt-0.5">{cat.tags.length} checks</span>
                            </div>
                            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                              <div className="w-14 sm:w-20 h-1.5 sm:h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{ 
                                    width: `${Math.min(100, (cat.score / cat.maxScore) * 100)}%`,
                                    backgroundColor: (cat.score / cat.maxScore) >= 0.8 ? '#10b981' : (cat.score / cat.maxScore) >= 0.5 ? '#f59e0b' : '#f43f5e'
                                  }}
                                />
                              </div>
                              <span className="text-xs sm:text-sm font-bold text-slate-700">{cat.score}<span className="text-slate-400 font-normal">/{cat.maxScore}</span></span>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-1 sm:px-2 pb-3 sm:pb-4">
                          <div className="flex flex-col gap-2 sm:gap-3 pt-2">
                            {cat.tags.map((tag, j) => (
                              <div key={j} className="flex gap-2 sm:gap-3 items-start p-2.5 sm:p-3 rounded-lg bg-slate-50 border border-slate-100/80">
                                {getStatusIcon(tag.status)}
                                <div className="flex-1 space-y-1 sm:space-y-1.5 min-w-0">
                                  <div className="flex items-start justify-between gap-1.5 flex-wrap">
                                    <span className="font-semibold text-xs sm:text-sm text-slate-800 leading-tight">{tag.name}</span>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {tag.characterCount !== undefined && tag.minLength !== undefined && (
                                        <span className="text-[10px] sm:text-xs text-slate-400">{tag.characterCount}ch</span>
                                      )}
                                      {getStatusBadge(tag.status)}
                                    </div>
                                  </div>
                                  {tag.value ? (
                                    <p className="text-slate-600 break-all font-mono bg-white p-1.5 border border-slate-200 rounded text-[11px] sm:text-[12px] leading-relaxed">{tag.value}</p>
                                  ) : (
                                    <p className="text-xs italic text-slate-400">Not provided</p>
                                  )}
                                  {tag.feedback && (
                                    <p className="text-[11px] sm:text-xs font-medium text-slate-500 bg-slate-100 inline-block px-2 py-1 rounded leading-snug">
                                      {tag.feedback}
                                    </p>
                                  )}
                                  {tag.minLength !== undefined && tag.maxLength !== undefined && (
                                    <p className="text-[10px] sm:text-xs text-slate-400">
                                      Recommended: {tag.minLength}–{tag.maxLength} chars
                                    </p>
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
              <div className="lg:col-span-7 space-y-5 sm:space-y-8">
                
                <Card className="border-border/60 shadow-sm bg-white pt-1 sm:pt-2">
                  <CardHeader className="pb-0 px-4 sm:px-6 pt-4 sm:pt-6">
                    <CardTitle className="font-display text-lg sm:text-xl text-slate-800 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
                      Visual Previews
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm truncate max-w-full">
                      How <span className="font-medium">{analyzedUrl}</span> appears on platforms
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4 sm:pt-6 px-3 sm:px-6">
                    <Tabs defaultValue="google" className="w-full">
                      <TabsList className="w-full grid grid-cols-3 mb-4 sm:mb-6 bg-slate-100 p-1 rounded-xl">
                        <TabsTrigger value="google" className="rounded-lg data-[state=active]:shadow-sm text-xs sm:text-sm py-1.5">
                          <Search className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 hidden xs:inline" /> Google
                        </TabsTrigger>
                        <TabsTrigger value="twitter" className="rounded-lg data-[state=active]:shadow-sm text-xs sm:text-sm py-1.5">
                          <Twitter className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 hidden xs:inline" /> Twitter
                        </TabsTrigger>
                        <TabsTrigger value="facebook" className="rounded-lg data-[state=active]:shadow-sm text-xs sm:text-sm py-1.5">
                          <Facebook className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 hidden xs:inline" /> Facebook
                        </TabsTrigger>
                      </TabsList>
                      
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 sm:p-6 lg:p-8 min-h-[260px] sm:min-h-[300px] flex items-center justify-center">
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
                    <CollapsibleTrigger className="w-full flex items-center justify-between p-4 sm:p-6 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <div className="p-1.5 sm:p-2 bg-slate-100 rounded-lg text-slate-600 shrink-0">
                          <Code className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                        <div className="flex flex-col items-start text-left min-w-0">
                          <h3 className="font-display font-semibold text-slate-800 text-sm sm:text-base">Raw Meta Tags</h3>
                          <p className="text-xs sm:text-sm text-slate-500">{Object.keys(data.rawTags).length} tags extracted</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 transition-transform duration-200 [[data-state=open]_&]:rotate-90 shrink-0 ml-2" />
                    </CollapsibleTrigger>
                    
                    <CollapsibleContent>
                      <div className="px-3 sm:px-6 pb-3 sm:pb-6">
                        <div className="bg-slate-900 rounded-xl p-3 sm:p-4 overflow-x-auto border border-slate-800 shadow-inner">
                          <table className="w-full text-[11px] sm:text-xs font-mono">
                            <tbody>
                              {Object.entries(data.rawTags).map(([key, value]) => (
                                <tr key={key} className="border-b border-slate-800/50 last:border-0">
                                  <td className="text-blue-400 pr-3 sm:pr-6 py-1.5 whitespace-nowrap align-top w-28 sm:w-40 truncate max-w-[110px] sm:max-w-[140px]">{key}</td>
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
              className="flex flex-col items-center justify-center py-12 sm:py-24 text-center px-4"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-100 rounded-full flex items-center justify-center mb-5 sm:mb-6">
                <Globe className="w-8 h-8 sm:w-10 sm:h-10 text-slate-300" />
              </div>
              <h2 className="text-lg sm:text-xl font-display font-semibold text-slate-700 mb-2">Ready to Analyze</h2>
              <p className="text-slate-500 max-w-sm text-sm sm:text-base">Enter any website URL above to generate a comprehensive SEO and social sharing report.</p>
              
              <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-2xl w-full">
                {[
                  { icon: <Search className="w-4 h-4 sm:w-5 sm:h-5" />, label: "Google Preview", desc: "See your search result appearance" },
                  { icon: <Twitter className="w-4 h-4 sm:w-5 sm:h-5" />, label: "Twitter Card", desc: "Preview your social sharing card" },
                  { icon: <Facebook className="w-4 h-4 sm:w-5 sm:h-5" />, label: "Facebook Link", desc: "See your Open Graph preview" },
                ].map((item, i) => (
                  <div key={i} className="flex sm:flex-col items-center sm:items-center p-3 sm:p-4 bg-white rounded-xl border border-border/60 shadow-sm gap-3">
                    <div className="p-2 sm:p-2.5 bg-primary/10 text-primary rounded-lg shrink-0">{item.icon}</div>
                    <div className="text-left sm:text-center">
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
