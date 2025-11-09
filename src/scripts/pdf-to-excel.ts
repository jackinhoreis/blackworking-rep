#!/usr/bin/env node

import { extractPDFContent, extractTabularData, parseTextToRows } from '../utils/pdfExtractor.js';
import { generateExcel, generateExcelWithMultipleSheets, formatDataForExcel } from '../utils/excelGenerator.js';
import fs from 'fs';
import path from 'path';

interface ProcessOptions {
  inputPath: string;
  outputPath?: string;
  outputFileName?: string;
  sheetName?: string;
  useTabularExtraction?: boolean;
}

/**
 * Processa um único arquivo PDF e gera um Excel
 */
async function processSinglePDF(options: ProcessOptions): Promise<string> {
  const {
    inputPath,
    outputPath = process.cwd(),
    outputFileName,
    sheetName = 'Dados PDF',
    useTabularExtraction = true
  } = options;

  console.log(`📄 Processando PDF: ${inputPath}`);
  
  // Extrai conteúdo do PDF
  const pdfData = await extractPDFContent(inputPath);
  console.log(`✓ PDF extraído com sucesso (${pdfData.pages} páginas)`);
  
  // Converte texto em dados estruturados
  const rows = useTabularExtraction 
    ? extractTabularData(pdfData.text)
    : parseTextToRows(pdfData.text);
  
  console.log(`✓ ${rows.length} linhas de dados extraídas`);
  
  // Formata os dados
  const formattedData = formatDataForExcel(rows);
  
  // Gera nome do arquivo se não fornecido
  const fileName = outputFileName || `${path.basename(inputPath, '.pdf')}_dados.xlsx`;
  
  // Gera o Excel
  const excelPath = generateExcel(formattedData, {
    sheetName,
    outputPath,
    fileName
  });
  
  console.log(`✅ Excel gerado com sucesso: ${excelPath}`);
  return excelPath;
}

/**
 * Processa múltiplos arquivos PDF e gera um Excel com múltiplas planilhas
 */
async function processMultiplePDFs(
  inputPaths: string[],
  outputPath: string = process.cwd(),
  outputFileName: string = `pdfs_consolidados_${Date.now()}.xlsx`
): Promise<string> {
  console.log(`📚 Processando ${inputPaths.length} arquivos PDF...`);
  
  const sheets: Record<string, Array<Record<string, any>>> = {};
  
  for (const inputPath of inputPaths) {
    try {
      console.log(`\n📄 Processando: ${inputPath}`);
      
      const pdfData = await extractPDFContent(inputPath);
      const rows = extractTabularData(pdfData.text);
      const formattedData = formatDataForExcel(rows);
      
      // Nome da planilha baseado no nome do arquivo
      const sheetName = path.basename(inputPath, '.pdf').substring(0, 31); // Excel limita a 31 caracteres
      sheets[sheetName] = formattedData;
      
      console.log(`✓ ${rows.length} linhas extraídas de ${sheetName}`);
    } catch (error) {
      console.error(`❌ Erro ao processar ${inputPath}:`, error instanceof Error ? error.message : error);
    }
  }
  
  if (Object.keys(sheets).length === 0) {
    throw new Error('Nenhum PDF foi processado com sucesso');
  }
  
  const excelPath = generateExcelWithMultipleSheets(sheets, {
    outputPath,
    fileName: outputFileName
  });
  
  console.log(`\n✅ Excel consolidado gerado: ${excelPath}`);
  return excelPath;
}

/**
 * Função principal
 */
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log(`
📊 Conversor de PDF para Excel

Uso:
  npm run pdf-to-excel <arquivo.pdf> [opções]
  npm run pdf-to-excel <arquivo1.pdf> <arquivo2.pdf> ... [opções]

Opções:
  --output <caminho>     Diretório de saída (padrão: diretório atual)
  --name <nome>          Nome do arquivo Excel de saída
  --sheet <nome>         Nome da planilha (apenas para arquivo único)
  --simple               Usa extração simples linha por linha

Exemplos:
  npm run pdf-to-excel documento.pdf
  npm run pdf-to-excel documento.pdf --output ./output --name resultado.xlsx
  npm run pdf-to-excel doc1.pdf doc2.pdf doc3.pdf --name consolidado.xlsx
    `);
    process.exit(0);
  }
  
  // Parse argumentos
  const pdfFiles: string[] = [];
  let outputPath = process.cwd();
  let outputFileName: string | undefined;
  let sheetName = 'Dados PDF';
  let useTabularExtraction = true;
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--output' && args[i + 1]) {
      outputPath = args[++i];
    } else if (arg === '--name' && args[i + 1]) {
      outputFileName = args[++i];
    } else if (arg === '--sheet' && args[i + 1]) {
      sheetName = args[++i];
    } else if (arg === '--simple') {
      useTabularExtraction = false;
    } else if (!arg.startsWith('--')) {
      pdfFiles.push(arg);
    }
  }
  
  // Valida arquivos
  const validPdfFiles = pdfFiles.filter(file => {
    if (!fs.existsSync(file)) {
      console.error(`❌ Arquivo não encontrado: ${file}`);
      return false;
    }
    if (!file.toLowerCase().endsWith('.pdf')) {
      console.error(`❌ Arquivo não é PDF: ${file}`);
      return false;
    }
    return true;
  });
  
  if (validPdfFiles.length === 0) {
    console.error('❌ Nenhum arquivo PDF válido fornecido');
    process.exit(1);
  }
  
  try {
    if (validPdfFiles.length === 1) {
      // Processa um único PDF
      await processSinglePDF({
        inputPath: validPdfFiles[0],
        outputPath,
        outputFileName,
        sheetName,
        useTabularExtraction
      });
    } else {
      // Processa múltiplos PDFs
      await processMultiplePDFs(validPdfFiles, outputPath, outputFileName);
    }
  } catch (error) {
    console.error('❌ Erro:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

// Executa apenas se for o módulo principal
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
}

export { processSinglePDF, processMultiplePDFs };
