/**
 * PDF generation for AI Resume Generator
 */

const PDFGenerator = (() => {
  function download(element, filename = 'resume.pdf') {
    const opt = {
      margin: 0,
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        letterRendering: true,
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
      },
    };

    return html2pdf().set(opt).from(element).save();
  }

  return { download };
})();
