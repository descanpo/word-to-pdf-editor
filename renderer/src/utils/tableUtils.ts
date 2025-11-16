export interface TableCell {
  content: string;
  rowspan?: number;
  colspan?: number;
}

export interface TableRow {
  cells: TableCell[];
}

export interface Table {
  rows: TableRow[];
}

export function createTable(rows: number, cols: number): Table {
  const table: Table = { rows: [] };
  
  for (let i = 0; i < rows; i++) {
    const row: TableRow = { cells: [] };
    for (let j = 0; j < cols; j++) {
      row.cells.push({ content: '' });
    }
    table.rows.push(row);
  }
  
  return table;
}

export function insertRow(table: Table, index: number): Table {
  const newTable = JSON.parse(JSON.stringify(table));
  const colCount = newTable.rows[0]?.cells.length || 1;
  const newRow: TableRow = { cells: [] };
  
  for (let i = 0; i < colCount; i++) {
    newRow.cells.push({ content: '' });
  }
  
  newTable.rows.splice(index, 0, newRow);
  return newTable;
}

export function deleteRow(table: Table, index: number): Table {
  const newTable = JSON.parse(JSON.stringify(table));
  if (newTable.rows.length > 1) {
    newTable.rows.splice(index, 1);
  }
  return newTable;
}

export function insertColumn(table: Table, index: number): Table {
  const newTable = JSON.parse(JSON.stringify(table));
  
  newTable.rows.forEach((row: TableRow) => {
    row.cells.splice(index, 0, { content: '' });
  });
  
  return newTable;
}

export function deleteColumn(table: Table, index: number): Table {
  const newTable = JSON.parse(JSON.stringify(table));
  
  if (newTable.rows[0]?.cells.length > 1) {
    newTable.rows.forEach((row: TableRow) => {
      row.cells.splice(index, 1);
    });
  }
  
  return newTable;
}

export function mergeCells(table: Table, startRow: number, startCol: number, endRow: number, endCol: number): Table {
  const newTable = JSON.parse(JSON.stringify(table));
  const cell = newTable.rows[startRow].cells[startCol];
  
  // Calculate colspan and rowspan
  const colspan = endCol - startCol + 1;
  const rowspan = endRow - startRow + 1;
  
  cell.colspan = colspan;
  cell.rowspan = rowspan;
  
  // Mark other cells as merged (empty content)
  for (let i = startRow; i <= endRow; i++) {
    for (let j = startCol; j <= endCol; j++) {
      if (i !== startRow || j !== startCol) {
        newTable.rows[i].cells[j] = { content: '', rowspan: 0, colspan: 0 };
      }
    }
  }
  
  return newTable;
}

export function tableToHTML(table: Table): string {
  let html = '<table>';
  
  table.rows.forEach((row) => {
    html += '<tr>';
    row.cells.forEach((cell) => {
      if (cell.rowspan !== 0 && cell.colspan !== 0) {
        const attrs: string[] = [];
        if (cell.rowspan && cell.rowspan > 1) attrs.push(`rowspan="${cell.rowspan}"`);
        if (cell.colspan && cell.colspan > 1) attrs.push(`colspan="${cell.colspan}"`);
        const attrStr = attrs.length > 0 ? ' ' + attrs.join(' ') : '';
        html += `<td${attrStr}>${cell.content || ''}</td>`;
      }
    });
    html += '</tr>';
  });
  
  html += '</table>';
  return html;
}

