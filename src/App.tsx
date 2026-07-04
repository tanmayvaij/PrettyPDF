import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { Download, Plus, Trash2, LayoutTemplate, FileCode2, Globe } from "lucide-react"

interface Slide {
  id: string;
  content: string;
}

const baseTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PrettyPDF Template</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                        display: ['Outfit', 'sans-serif'],
                    },
                    colors: {
                        teal: { 50: '#f0fdfa', 100: '#ccfbf1', 500: '#14b8a6', 600: '#0d9488', 900: '#134e4a' },
                        emerald: { 50: '#ecfdf5', 500: '#10b981', 900: '#064e3b' }
                    }
                }
            }
        }
    </script>
    <style>
        body { margin: 0; padding: 0; background-color: #0f172a; color: #334155; overflow-x: hidden; }
        .presentation-container { display: flex; flex-direction: column; align-items: center; gap: 2rem; padding: 2rem; }
        .slide { width: 297mm; height: 210mm; background: white; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); border-radius: 1rem; position: relative; overflow: hidden; display: flex; flex-direction: column; page-break-after: always; flex-shrink: 0; }
        @media print {
            @page { size: A4 landscape; margin: 0; }
            body { background-color: white; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            .presentation-container { padding: 0; gap: 0; display: block; }
            .slide { width: 297mm; height: 210mm; box-shadow: none; border-radius: 0; margin: 0; page-break-after: always; page-break-inside: avoid; }
            .no-print { display: none !important; }
        }
    </style>
</head>
<body>
    <div class="presentation-container">
<!-- SLIDES_PLACEHOLDER -->
    </div>
</body>
</html>`;


function App() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [activeSlideId, setActiveSlideId] = useState<string | null>(null);
  const [template, setTemplate] = useState<string>('');
  const iframeRef = useRef<HTMLIFrameElement>(null)

  // Initialize on mount
  useEffect(() => {
    const defaultSlide: Slide = {
      id: crypto.randomUUID(),
      content: `            <div class="h-full w-full p-[60px] flex flex-col justify-center items-center text-center">
                <div class="w-24 h-24 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-3xl flex items-center justify-center mb-8 shadow-2xl mx-auto">
                    <svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                </div>
                <h1 class="text-6xl font-display font-bold text-slate-900 mb-6 tracking-tight">PrettyPDF</h1>
                <p class="text-2xl text-slate-500 max-w-3xl font-light leading-relaxed mx-auto">
                    Start designing your custom brochure or presentation by editing this HTML.
                </p>
            </div>`
    };
    
    setTemplate(baseTemplate);
    setSlides([defaultSlide]);
    setActiveSlideId(defaultSlide.id);
  }, []);

  const handlePrint = () => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.focus();
      iframeRef.current.contentWindow.print();
    }
  }

  const handleExportHtml = () => {
    // Generate the full HTML for preview
    const fullHtml = template.replace(
      '<!-- SLIDES_PLACEHOLDER -->',
      slides.map(s => `<div class="slide">\n${s.content}\n</div>`).join('\n')
    );

    // Inject styles for full-screen website view
    const websiteStyles = `
<style>
  html, body { 
    margin: 0; padding: 0; width: 100%; height: 100%; 
    scroll-snap-type: y mandatory; overflow-y: auto; overflow-x: hidden; 
    background-color: white !important;
  }
  .presentation-container { 
    padding: 0 !important; gap: 0 !important; width: 100%; display: flex; flex-direction: column;
  }
  .slide { 
    width: 100vw !important; 
    height: 100vh !important; 
    border-radius: 0 !important; 
    box-shadow: none !important; 
    margin: 0 !important;
    scroll-snap-align: start;
    page-break-after: avoid; 
  }
</style>
`;
    // Insert styles before closing head
    const websiteHtml = fullHtml.replace('</head>', `${websiteStyles}</head>`);

    // Trigger download
    const blob = new Blob([websiteHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'presentation.html';
    a.click();
    URL.revokeObjectURL(url);
  }

  const addSlide = () => {
    const newSlide: Slide = {
      id: crypto.randomUUID(),
      content: `            <div class="h-full w-full p-[60px] flex flex-col justify-center items-center text-center">
                <h2 class="text-4xl font-display font-bold text-slate-900 mb-6">New Slide</h2>
                <p class="text-xl text-slate-500 max-w-2xl font-light mx-auto">
                    Add your content here...
                </p>
            </div>`
    };
    setSlides([...slides, newSlide]);
    setActiveSlideId(newSlide.id);
  }

  const deleteSlide = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (slides.length <= 1) return; // Prevent deleting the last slide

    const newSlides = slides.filter(s => s.id !== id);
    setSlides(newSlides);

    if (activeSlideId === id) {
      setActiveSlideId(newSlides[0].id);
    }
  }

  const updateSlideContent = (content: string) => {
    setSlides(slides.map(s =>
      s.id === activeSlideId ? { ...s, content } : s
    ));
  }

  const activeSlide = slides.find(s => s.id === activeSlideId);

  let previewHtml = template.replace(
    '<!-- SLIDES_PLACEHOLDER -->',
    slides.map(s => `<div class="slide" id="slide-${s.id}">\n${s.content}\n</div>`).join('\n')
  );

  if (activeSlideId) {
    const scrollScript = `
      <script>
        // Wait a tiny bit to ensure layout is done before scrolling
        setTimeout(() => {
          const activeSlide = document.getElementById('slide-${activeSlideId}');
          if (activeSlide) {
            activeSlide.scrollIntoView({ behavior: 'instant', block: 'start' });
          }
        }, 10);
      </script>
    `;
    previewHtml = previewHtml.replace('</body>', `${scrollScript}</body>`);
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Navbar */}
      <header className="h-16 border-b bg-white flex items-center justify-between px-6 shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-sm">
            <LayoutTemplate className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-xl tracking-tight text-slate-800">PrettyPDF</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={handleExportHtml} size="lg" variant="outline" className="h-12 gap-2 text-slate-600 border-slate-200 hover:bg-slate-50 shadow-sm rounded-lg px-8 text-base">
            <Globe className="w-5 h-5" />
            Export Website
          </Button>
          <Button onClick={handlePrint} size="lg" className="h-12 gap-2 bg-teal-600 hover:bg-teal-700 text-white shadow-md rounded-lg px-8 text-base">
            <Download className="w-5 h-5" />
            Save as PDF
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden h-[calc(100vh-4rem)]">
        <ResizablePanelGroup orientation="horizontal">

          {/* Editor Panel */}
          <ResizablePanel defaultSize={35} minSize={25} className="bg-white flex flex-row">

            {/* Sidebar with slides list */}
            <div className="w-36 bg-slate-50 flex flex-col border-r border-slate-200 shrink-0">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Slides</span>
                <button onClick={addSlide} className="p-1 hover:bg-slate-200 rounded text-slate-600 transition-colors" title="Add slide">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {slides.map((slide, index) => (
                  <div
                    key={slide.id}
                    onClick={() => setActiveSlideId(slide.id)}
                    className={`group relative p-3 rounded-lg cursor-pointer transition-all border ${activeSlideId === slide.id
                        ? 'bg-white border-teal-500 shadow-sm ring-1 ring-teal-500'
                        : 'bg-transparent border-transparent hover:bg-slate-200'
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium ${activeSlideId === slide.id ? 'text-teal-700' : 'text-slate-600'}`}>
                        Slide {index + 1}
                      </span>
                      {slides.length > 1 && (
                        <button
                          onClick={(e) => deleteSlide(slide.id, e)}
                          className={`p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors ${activeSlideId === slide.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          title="Delete slide"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Code Editor */}
            <div className="flex-1 flex flex-col min-w-0">
              <div className="h-14 border-b border-slate-200 flex items-center px-4 gap-2 bg-white shrink-0">
                <FileCode2 className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-600">
                  {activeSlideId ? `Slide ${slides.findIndex(s => s.id === activeSlideId) + 1} HTML` : 'No slide selected'}
                </span>
              </div>
              <div className="flex-1 p-4 bg-slate-50/50 overflow-hidden">
                {activeSlide ? (
                  <Textarea
                    className="w-full h-full font-mono text-sm resize-none bg-white p-5 rounded-xl border-slate-200 focus-visible:ring-1 focus-visible:ring-teal-500 shadow-sm leading-relaxed overflow-y-auto [field-sizing:fixed]"
                    value={activeSlide.content}
                    onChange={(e) => updateSlideContent(e.target.value)}
                    placeholder="HTML content for this slide..."
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                    Select or create a slide to edit
                  </div>
                )}
              </div>
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle className="bg-slate-200" />

          {/* Preview Panel */}
          <ResizablePanel defaultSize={65} minSize={30} className="bg-slate-100 flex flex-col relative overflow-hidden">

            <iframe
              ref={iframeRef}
              title="Preview"
              srcDoc={previewHtml}
              className="w-full h-full border-none bg-white shadow-2xl"
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  )
}

export default App

