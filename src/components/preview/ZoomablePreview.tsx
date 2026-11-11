import React, { useRef } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Download, Loader2 } from 'lucide-react';
import { Resume, TemplateId } from '../../types/resume';
import { ModernTemplate } from './ModernTemplate';
import { MinimalTemplate } from './MinimalTemplate';

const TEMPLATES: Record<TemplateId, React.ComponentType<{ resume: Resume }>> = {
  modern: ModernTemplate,
  minimal: MinimalTemplate,
};

const ZOOM_LEVELS = [50, 75, 100, 125, 150];

interface Props {
  resume: Resume;
  zoom: number;
  onZoomChange: (z: number) => void;
  onExportPDF?: () => void;
  onShare?: () => void;
  exporting?: boolean;
}

export function ZoomablePreview({ resume, zoom, onZoomChange, onExportPDF, exporting }: Props) {
  const Template = TEMPLATES[resume.template] ?? ModernTemplate;
  const containerRef = useRef<HTMLDivElement>(null);

  const zoomIn = () => {
    const next = ZOOM_LEVELS.find((z) => z > zoom);
    if (next) onZoomChange(next);
  };

  const zoomOut = () => {
    const prev = [...ZOOM_LEVELS].reverse().find((z) => z < zoom);
    if (prev) onZoomChange(prev);
  };

  const fitToScreen = () => onZoomChange(75);

  const A4_W = 794;
  const A4_H = 1123; // 297mm at 96dpi
  const scaledW = A4_W * (zoom / 100);
  // Pull subsequent content up to eliminate empty space from CSS scale transform
  const scaleMarginBottom = -(A4_H * (1 - zoom / 100));

  return (
    <div className="flex flex-col h-full min-h-0 bg-slate-300">
      {/* Zoom controls */}
      <div className="flex-shrink-0 flex items-center justify-between px-4 py-2 bg-slate-200 border-b border-slate-300">
        <div className="flex items-center gap-1">
          <button
            onClick={zoomOut}
            disabled={zoom <= ZOOM_LEVELS[0]}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-300 text-slate-600 disabled:opacity-30 transition-colors"
            title="Diminuir zoom"
          >
            <ZoomOut size={14} />
          </button>

          <select
            value={zoom}
            onChange={(e) => onZoomChange(Number(e.target.value))}
            className="text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-sky-400 cursor-pointer"
          >
            {ZOOM_LEVELS.map((z) => (
              <option key={z} value={z}>{z}%</option>
            ))}
          </select>

          <button
            onClick={zoomIn}
            disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-300 text-slate-600 disabled:opacity-30 transition-colors"
            title="Aumentar zoom"
          >
            <ZoomIn size={14} />
          </button>

          <button
            onClick={fitToScreen}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-300 text-slate-600 transition-colors ml-1"
            title="Ajustar à tela"
          >
            <Maximize2 size={13} />
          </button>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Pré-visualização A4
        </div>
      </div>

      {/* Preview area */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto min-h-0 flex justify-center pt-6 pb-4 px-4"
      >
        <div style={{ width: scaledW, flexShrink: 0 }}>
          {/* A4 template — scale wrapper; export targets the template's own id inside */}
          <div
            style={{
              width: A4_W,
              transformOrigin: 'top left',
              transform: `scale(${zoom / 100})`,
              marginBottom: scaleMarginBottom,
              boxShadow: '0 4px 32px rgba(0,0,0,0.18)',
              borderRadius: 2,
              overflow: 'hidden',
              position: 'relative',
              zIndex: 0,
            }}
          >
            <Template resume={resume} />
          </div>

          {/* PDF button — tight to template visual bottom */}
          {onExportPDF && (
            <div className="flex justify-center" style={{ marginTop: 10, position: 'relative', zIndex: 1 }}>
              <button
                onClick={onExportPDF}
                disabled={exporting}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-sky-500 hover:bg-sky-600 disabled:opacity-60 rounded-xl transition-colors shadow-md shadow-sky-200"
              >
                {exporting
                  ? <Loader2 size={15} className="animate-spin" />
                  : <Download size={15} />}
                {exporting ? 'Gerando PDF…' : 'Baixar PDF'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
