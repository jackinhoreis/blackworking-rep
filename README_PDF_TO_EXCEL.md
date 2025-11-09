# 📊 Conversor de PDF para Excel

Este projeto inclui uma ferramenta para extrair conteúdo de arquivos PDF e exportar para planilhas Excel (.xlsx).

## 🚀 Como Usar

### Instalação

As dependências já estão instaladas. Se precisar reinstalar:

```bash
npm install
```

### Uso Básico

#### Converter um único PDF:

```bash
npm run pdf-to-excel -- seu-arquivo.pdf
```

Isso irá gerar um arquivo Excel no diretório atual com o nome `seu-arquivo_dados.xlsx`.

#### Especificar nome do arquivo de saída:

```bash
npm run pdf-to-excel -- documento.pdf --name resultado.xlsx
```

#### Especificar diretório de saída:

```bash
npm run pdf-to-excel -- documento.pdf --output ./saida
```

#### Especificar nome da planilha:

```bash
npm run pdf-to-excel -- documento.pdf --sheet "Meus Dados"
```

#### Usar extração simples (linha por linha):

```bash
npm run pdf-to-excel -- documento.pdf --simple
```

### Processar Múltiplos PDFs

Você pode processar vários PDFs de uma vez. Cada PDF será uma planilha separada no mesmo arquivo Excel:

```bash
npm run pdf-to-excel -- arquivo1.pdf arquivo2.pdf arquivo3.pdf --name consolidado.xlsx
```

## 📋 Opções Disponíveis

| Opção | Descrição | Exemplo |
|-------|-----------|---------|
| `--output <caminho>` | Diretório onde o Excel será salvo | `--output ./resultados` |
| `--name <nome>` | Nome do arquivo Excel de saída | `--name dados.xlsx` |
| `--sheet <nome>` | Nome da planilha (apenas para arquivo único) | `--sheet "Dados 2024"` |
| `--simple` | Usa extração simples linha por linha | `--simple` |

## 🔧 Funcionalidades

### Extração Inteligente de Dados

Por padrão, o script tenta detectar automaticamente se o PDF contém dados tabulares (com colunas) e extrai de forma estruturada.

- **Modo Tabular** (padrão): Detecta colunas e cabeçalhos automaticamente
- **Modo Simples** (`--simple`): Extrai linha por linha sem estruturação

### Múltiplas Planilhas

Ao processar múltiplos PDFs, cada arquivo vira uma planilha separada no Excel, facilitando a comparação e análise.

## 📁 Estrutura dos Arquivos

```
src/
├── utils/
│   ├── pdfExtractor.ts      # Funções para extrair dados de PDFs
│   └── excelGenerator.ts    # Funções para gerar arquivos Excel
└── scripts/
    └── pdf-to-excel.ts      # Script principal CLI
```

## 🛠️ Desenvolvimento

### Usar as Funções Programaticamente

Você pode importar e usar as funções diretamente no seu código:

```typescript
import { extractPDFContent, extractTabularData } from './src/utils/pdfExtractor.js';
import { generateExcel } from './src/utils/excelGenerator.js';

// Extrair dados do PDF
const pdfData = await extractPDFContent('meu-arquivo.pdf');
const rows = extractTabularData(pdfData.text);

// Gerar Excel
const excelPath = generateExcel(rows, {
  sheetName: 'Meus Dados',
  outputPath: './output',
  fileName: 'resultado.xlsx'
});
```

## 📝 Exemplos

### Exemplo 1: Converter PDF de Relatório

```bash
npm run pdf-to-excel -- relatorio-mensal.pdf --name relatorio-janeiro.xlsx --sheet "Janeiro 2024"
```

### Exemplo 2: Consolidar Múltiplos Relatórios

```bash
npm run pdf-to-excel -- jan.pdf fev.pdf mar.pdf --name primeiro-trimestre.xlsx
```

### Exemplo 3: Extração Simples

```bash
npm run pdf-to-excel -- documento-texto.pdf --simple --name texto-extraido.xlsx
```

## ⚠️ Notas Importantes

1. **Formato do PDF**: A qualidade da extração depende de como o PDF foi criado. PDFs escaneados (imagens) não funcionarão sem OCR.

2. **Dados Tabulares**: O modo tabular funciona melhor com PDFs que têm dados organizados em colunas com espaçamento consistente.

3. **Tamanho dos Arquivos**: PDFs muito grandes podem levar mais tempo para processar.

4. **Nomes de Planilhas**: O Excel limita nomes de planilhas a 31 caracteres. Nomes mais longos serão truncados.

## 🐛 Solução de Problemas

### Erro: "Arquivo não encontrado"
Certifique-se de que o caminho para o PDF está correto. Use caminhos relativos ou absolutos.

### Dados não estruturados corretamente
Tente usar a opção `--simple` para extração linha por linha, ou ajuste o PDF original.

### Excel vazio ou com poucos dados
Verifique se o PDF contém texto extraível (não é apenas uma imagem escaneada).

## 📦 Dependências

- `pdf-parse@1.1.1` - Extração de conteúdo de PDFs
- `xlsx` - Geração de arquivos Excel
- `tsx` - Execução de TypeScript

## 📄 Licença

Este código faz parte do projeto Astro Netlify Platform Starter.
