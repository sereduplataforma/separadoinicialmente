export async function exportPDF(elementId: string, name: string): Promise<void> {
  const [html2canvas, { jsPDF }] = await Promise.all([
    import('html2canvas').then((m) => m.default),
    import('jspdf'),
  ]);

  const A4_PX = 794;
  const source = document.getElementById(elementId);
  if (!source) return;

  const container = document.createElement('div');
  container.style.cssText = `
    position:fixed; left:-9999px; top:0;
    width:${A4_PX}px; background:#fff; z-index:-1; overflow:visible;
  `;
  const clone = source.cloneNode(true) as HTMLElement;
  clone.style.width = `${A4_PX}px`;
  clone.style.transform = 'none';
  clone.style.boxShadow = 'none';
  clone.style.borderRadius = '0';
  clone.style.overflow = 'visible';
  container.appendChild(clone);
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: A4_PX,
      windowWidth: A4_PX,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = pdf.internal.pageSize.getHeight();
    const imgH = (canvas.height / canvas.width) * pdfW;

    // If content is within 5% of one A4 page, scale to fit rather than add a ghost second page
    if (imgH <= pdfH * 1.05) {
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfW, imgH);
    } else {
      let posY = 0;
      let remaining = imgH;
      let first = true;
      while (remaining > 2) {
        if (!first) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, -posY, pdfW, imgH);
        posY += pdfH;
        remaining -= pdfH;
        first = false;
      }
    }

    pdf.save(`${name.replace(/\s+/g, '-').toLowerCase()}.pdf`);
  } finally {
    document.body.removeChild(container);
  }
}
