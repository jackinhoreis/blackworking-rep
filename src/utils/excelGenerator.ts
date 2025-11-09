import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';

export interface ExcelOptions {
  sheetName?: string;
  outputPath?: string;
  fileName?: string;
}

/**
 * Gera um arquivo Excel a partir de dados estruturados
 * @param data Array de objetos representando as linhas
 * @param options Opções de configuração
 * @returns Caminho do arquivo gerado
 */
export function generateExcel(
  data: Array<Record<string, any>>,
  options: ExcelOptions = {}
): string {
  const {
    sheetName = 'Dados',
    outputPath = process.cwd(),
    fileName = `dados_${Date.now()}.xlsx`
  } = options;

  try {
    // Cria uma nova planilha
    const worksheet = XLSX.utils.json_to_sheet(data);
    
    // Cria um novo workbook
    const workbook = XLSX.utils.book_new();
    
    // Adiciona a planilha ao workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    
    // Define o caminho completo do arquivo
    const fullPath = path.join(outputPath, fileName);
    
    // Garante que o diretório existe
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    // Escreve o arquivo
    XLSX.writeFile(workbook, fullPath);
    
    return fullPath;
  } catch (error) {
    throw new Error(`Erro ao gerar Excel: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}

/**
 * Gera um arquivo Excel com múltiplas planilhas
 * @param sheets Objeto com nome da planilha como chave e dados como valor
 * @param options Opções de configuração
 * @returns Caminho do arquivo gerado
 */
export function generateExcelWithMultipleSheets(
  sheets: Record<string, Array<Record<string, any>>>,
  options: ExcelOptions = {}
): string {
  const {
    outputPath = process.cwd(),
    fileName = `dados_${Date.now()}.xlsx`
  } = options;

  try {
    // Cria um novo workbook
    const workbook = XLSX.utils.book_new();
    
    // Adiciona cada planilha
    Object.entries(sheets).forEach(([sheetName, data]) => {
      const worksheet = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    });
    
    // Define o caminho completo do arquivo
    const fullPath = path.join(outputPath, fileName);
    
    // Garante que o diretório existe
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    // Escreve o arquivo
    XLSX.writeFile(workbook, fullPath);
    
    return fullPath;
  } catch (error) {
    throw new Error(`Erro ao gerar Excel: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}

/**
 * Adiciona formatação básica aos dados antes de exportar
 * @param data Dados a serem formatados
 * @returns Dados formatados
 */
export function formatDataForExcel(data: Array<Record<string, any>>): Array<Record<string, any>> {
  return data.map(row => {
    const formattedRow: Record<string, any> = {};
    
    Object.entries(row).forEach(([key, value]) => {
      // Remove espaços extras
      if (typeof value === 'string') {
        formattedRow[key] = value.trim();
      } else {
        formattedRow[key] = value;
      }
    });
    
    return formattedRow;
  });
}
