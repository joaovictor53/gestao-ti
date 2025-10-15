import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface PDFExportOptions {
  filename: string;
  title: string;
  subtitle?: string;
  elementId?: string;
  element?: HTMLElement;
  orientation?: 'portrait' | 'landscape';
  format?: 'a4' | 'letter';
}

export class PDFService {
  /**
   * Exporta um elemento HTML para PDF
   */
  static async exportToPDF(options: PDFExportOptions): Promise<void> {
    try {
      const {
        filename,
        title,
        subtitle,
        elementId,
        element,
        orientation = 'portrait',
        format = 'a4'
      } = options;

      // Encontra o elemento a ser exportado
      const targetElement = element || (elementId ? document.getElementById(elementId) : null);
      
      if (!targetElement) {
        throw new Error('Elemento não encontrado para exportação');
      }

      // Configurações do canvas
      const canvas = await html2canvas(targetElement, {
        scale: 2, // Maior qualidade
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        height: targetElement.scrollHeight,
        width: targetElement.scrollWidth
      });

      // Configurações do PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format
      });

      // Dimensões da página
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      // Margens
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      
      // Adiciona cabeçalho
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(title, margin, margin + 10);
      
      if (subtitle) {
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(subtitle, margin, margin + 20);
      }

      // Adiciona data de geração
      const currentDate = new Date().toLocaleDateString('pt-BR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'italic');
      pdf.text(`Gerado em: ${currentDate}`, margin, margin + (subtitle ? 30 : 20));

      // Calcula dimensões da imagem
      const imgWidth = contentWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Posição inicial da imagem
      const startY = margin + (subtitle ? 40 : 30);
      
      // Verifica se a imagem cabe em uma página
      if (imgHeight <= pageHeight - startY - margin) {
        // Cabe em uma página
        pdf.addImage(imgData, 'PNG', margin, startY, imgWidth, imgHeight);
      } else {
        // Precisa dividir em múltiplas páginas
        let remainingHeight = imgHeight;
        let currentY = startY;
        let sourceY = 0;
        
        while (remainingHeight > 0) {
          const availableHeight = pageHeight - currentY - margin;
          const sliceHeight = Math.min(remainingHeight, availableHeight);
          
          // Calcula a proporção da fatia
          const sliceRatio = sliceHeight / imgHeight;
          const sourceHeight = canvas.height * sliceRatio;
          
          // Cria um canvas temporário para a fatia
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = canvas.width;
          tempCanvas.height = sourceHeight;
          
          const tempCtx = tempCanvas.getContext('2d');
          if (tempCtx) {
            tempCtx.drawImage(
              canvas,
              0, sourceY, canvas.width, sourceHeight,
              0, 0, canvas.width, sourceHeight
            );
            
            const tempImgData = tempCanvas.toDataURL('image/png');
            pdf.addImage(tempImgData, 'PNG', margin, currentY, imgWidth, sliceHeight);
          }
          
          remainingHeight -= sliceHeight;
          sourceY += sourceHeight;
          
          if (remainingHeight > 0) {
            pdf.addPage();
            currentY = margin;
          }
        }
      }

      // Adiciona rodapé com número da página
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.text(
          `Página ${i} de ${totalPages}`,
          pageWidth - margin - 30,
          pageHeight - 10
        );
      }

      // Salva o PDF
      pdf.save(`${filename}.pdf`);
      
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      throw new Error('Falha ao gerar o relatório em PDF');
    }
  }

  /**
   * Exporta dados tabulares para PDF
   */
  static async exportTableToPDF(
    data: any[],
    columns: { key: string; label: string; width?: number }[],
    options: Omit<PDFExportOptions, 'elementId' | 'element'>
  ): Promise<void> {
    try {
      const {
        filename,
        title,
        subtitle,
        orientation = 'portrait',
        format = 'a4'
      } = options;

      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);

      // Cabeçalho
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(title, margin, margin + 10);
      
      if (subtitle) {
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(subtitle, margin, margin + 20);
      }

      // Data de geração
      const currentDate = new Date().toLocaleDateString('pt-BR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'italic');
      pdf.text(`Gerado em: ${currentDate}`, margin, margin + (subtitle ? 30 : 20));

      // Configuração da tabela
      const startY = margin + (subtitle ? 40 : 30);
      const rowHeight = 8;
      const headerHeight = 10;
      
      // Calcula larguras das colunas
      const totalWidth = contentWidth;
      const columnWidths = columns.map(col => 
        col.width || totalWidth / columns.length
      );

      let currentY = startY;

      // Cabeçalho da tabela
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      
      let currentX = margin;
      columns.forEach((col, index) => {
        pdf.rect(currentX, currentY, columnWidths[index], headerHeight);
        pdf.text(col.label, currentX + 2, currentY + 7);
        currentX += columnWidths[index];
      });
      
      currentY += headerHeight;

      // Dados da tabela
      pdf.setFont('helvetica', 'normal');
      
      data.forEach((row, rowIndex) => {
        // Verifica se precisa de nova página
        if (currentY + rowHeight > pageHeight - margin) {
          pdf.addPage();
          currentY = margin;
        }

        currentX = margin;
        columns.forEach((col, colIndex) => {
          const value = row[col.key]?.toString() || '';
          pdf.rect(currentX, currentY, columnWidths[colIndex], rowHeight);
          pdf.text(value, currentX + 2, currentY + 5);
          currentX += columnWidths[colIndex];
        });
        
        currentY += rowHeight;
      });

      // Rodapé
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.text(
          `Página ${i} de ${totalPages}`,
          pageWidth - margin - 30,
          pageHeight - 10
        );
      }

      pdf.save(`${filename}.pdf`);
      
    } catch (error) {
      console.error('Erro ao gerar PDF da tabela:', error);
      throw new Error('Falha ao gerar o relatório em PDF');
    }
  }

  /**
   * Gera nome de arquivo baseado no título e data atual
   */
  static generateFilename(title: string): string {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
    const timeStr = date.toTimeString().split(' ')[0].replace(/:/g, '-'); // HH-MM-SS
    
    const cleanTitle = title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-');
    
    return `${cleanTitle}-${dateStr}-${timeStr}`;
  }
}