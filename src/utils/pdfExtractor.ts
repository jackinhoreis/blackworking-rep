import fs from 'fs';
import pdfParse from 'pdf-parse';

export interface PDFData {
  text: string;
  pages: number;
  info: any;
  metadata: any;
}

export interface ExtractedRow {
  [key: string]: string | number;
}

/**
 * Extrai o conteúdo de um arquivo PDF
 * @param filePath Caminho para o arquivo PDF
 * @returns Dados extraídos do PDF
 */
export async function extractPDFContent(filePath: string): Promise<PDFData> {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    
    return {
      text: data.text,
      pages: data.numpages,
      info: data.info,
      metadata: data.metadata
    };
  } catch (error) {
    throw new Error(`Erro ao extrair PDF: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}

/**
 * Converte o texto extraído em linhas estruturadas
 * @param text Texto extraído do PDF
 * @returns Array de objetos representando linhas de dados
 */
export function parseTextToRows(text: string): ExtractedRow[] {
  const lines = text.split('\n').filter(line => line.trim() !== '');
  
  // Exemplo básico: cada linha vira uma entrada
  // Você pode customizar esta função baseado na estrutura do seu PDF
  return lines.map((line, index) => ({
    'Linha': index + 1,
    'Conteúdo': line.trim()
  }));
}

/**
 * Tenta detectar e extrair dados tabulares do texto
 * @param text Texto extraído do PDF
 * @returns Array de objetos com dados estruturados
 */
export function extractTabularData(text: string): ExtractedRow[] {
  const lines = text.split('\n').filter(line => line.trim() !== '');
  
  if (lines.length === 0) {
    return [];
  }

  // Tenta detectar se a primeira linha contém cabeçalhos
  const firstLine = lines[0];
  const hasMultipleColumns = firstLine.split(/\s{2,}|\t/).length > 1;
  
  if (hasMultipleColumns) {
    // Assume que a primeira linha são os cabeçalhos
    const headers = firstLine.split(/\s{2,}|\t/).map(h => h.trim()).filter(h => h);
    
    return lines.slice(1).map(line => {
      const values = line.split(/\s{2,}|\t/).map(v => v.trim()).filter(v => v);
      const row: ExtractedRow = {};
      
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      
      return row;
    });
  }
  
  // Fallback: retorna linhas simples
  return parseTextToRows(text);
}
