import { Card } from "@/components/ui/card";
import { Globe, Image as ImageIcon } from "lucide-react";
import type { 
  GooglePreview, 
  TwitterPreview, 
  FacebookPreview 
} from "@workspace/api-client-react";

export function GoogleSearchPreview({ preview }: { preview: GooglePreview }) {
  return (
    <Card className="p-3 sm:p-5 bg-white border border-border/50 shadow-sm hover-elevate">
      <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
        {preview.faviconUrl ? (
          <img src={preview.faviconUrl} alt="favicon" className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-slate-100 p-1 shrink-0" />
        ) : (
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
            <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
          </div>
        )}
        <div className="flex flex-col min-w-0">
          <span className="text-xs sm:text-sm text-[#202124] truncate">{preview.title || "Website Title"}</span>
          <span className="text-[11px] sm:text-[12px] text-[#4d5156] truncate">{preview.url || "https://example.com"}</span>
        </div>
      </div>
      <div className="flex flex-col">
        <a href="#" className="text-base sm:text-xl text-[#1a0dab] font-medium hover:underline mb-1 truncate block">
          {preview.title || "Your Page Title Looks Like This"}
        </a>
        <p className="text-[#4d5156] text-xs sm:text-sm leading-snug line-clamp-2">
          {preview.description || "Your page description will appear here. It should be compelling and accurately describe the content on your page to encourage clicks from searchers."}
        </p>
      </div>
    </Card>
  );
}

export function TwitterCardPreview({ preview }: { preview: TwitterPreview }) {
  return (
    <Card className="overflow-hidden bg-white border border-slate-200 shadow-sm rounded-xl max-w-lg mx-auto hover-elevate">
      {preview.imageUrl ? (
        <div className="w-full aspect-[1.91/1] bg-slate-100 border-b border-slate-200">
          <img src={preview.imageUrl} alt="Twitter Card" className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="w-full aspect-[1.91/1] bg-slate-50 border-b border-slate-200 flex flex-col items-center justify-center text-slate-400">
          <ImageIcon className="w-12 h-12 mb-2 opacity-50" />
          <span className="text-sm font-medium">No Image Provided</span>
        </div>
      )}
      <div className="p-3">
        <span className="text-slate-500 text-[13px] mb-0.5 block truncate">
          {preview.siteName || "example.com"}
        </span>
        <h3 className="text-slate-900 font-bold text-[15px] leading-tight mb-1 truncate">
          {preview.title || "Your Twitter Card Title"}
        </h3>
        <p className="text-slate-500 text-[14px] leading-snug line-clamp-2">
          {preview.description || "The description of your twitter card goes here. Make it interesting."}
        </p>
      </div>
    </Card>
  );
}

export function FacebookLinkPreview({ preview }: { preview: FacebookPreview }) {
  return (
    <Card className="overflow-hidden bg-white border border-slate-200 shadow-sm max-w-lg mx-auto hover-elevate">
      {preview.imageUrl ? (
        <div className="w-full aspect-[1.91/1] bg-slate-100">
          <img src={preview.imageUrl} alt="Facebook Link" className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="w-full aspect-[1.91/1] bg-slate-50 flex flex-col items-center justify-center text-slate-400 border-b border-slate-100">
          <ImageIcon className="w-12 h-12 mb-2 opacity-50" />
          <span className="text-sm font-medium">No Image Provided</span>
        </div>
      )}
      <div className="p-3 bg-[#f2f3f5] border-t border-slate-200">
        <span className="text-[#606770] text-[12px] uppercase tracking-wider mb-1 block truncate">
          {preview.siteName || new URL(preview.url || "https://example.com").hostname.replace('www.', '')}
        </span>
        <h3 className="text-[#1d2129] font-bold text-[16px] leading-tight mb-1 truncate">
          {preview.title || "Your Facebook Link Preview Title"}
        </h3>
        <p className="text-[#606770] text-[14px] leading-snug line-clamp-1">
          {preview.description || "Description of your webpage to show on Facebook."}
        </p>
      </div>
    </Card>
  );
}
