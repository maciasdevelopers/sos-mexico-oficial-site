import { Injectable } from '@angular/core';
import { Workbook } from "exceljs";
import * as ExcelJS from 'exceljs';
import * as fs from "file-saver";
import { ExcelColumnas } from '../interfaces/ExcelColumnas';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class DescargaExcel {
  constructor(private translate:TranslateService,){}

  async descarga_xlsx_documento(data:any[],columnas:ExcelColumnas[],hoja:any,nombre_documento:any){ 
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet(hoja);
    // =====================
    // 1) Generar encabezados dinámicos
    // =====================
    let currentRow = 1;
    const buildHeaders = (cols:ExcelColumnas[],row:number,colStart:number):number => {
      let colIndex = colStart;
      cols.forEach((col) => {
        const colspan = col.colspan || 1;
        const rowspan = col.rowspan || 1;
        
        //celda principal
        const celda = worksheet.getCell(row,colIndex);
        celda.value = col.label;
        celda.font = { bold: true };
        celda.alignment = { horizontal: 'center', vertical: 'middle' };

        //merge si aplica
        if (colspan > 1 || rowspan > 1) {
          worksheet.mergeCells(row, colIndex, row + rowspan - 1, colIndex + colspan - 1);
        }

        //Si tiene hijos, los dibujamos en la siguiente fila
        if (col.children) {
          buildHeaders(col.children,row + 1, colIndex);
        }

        colIndex += colspan;
      });
      return colIndex;
    };
    buildHeaders(columnas,currentRow,1);
    // =====================
    // 2) Generar filas de datos
    // =====================
    const columnasPlanas = (cols:ExcelColumnas[]): ExcelColumnas[] => {
      return cols.flatMap((col:any) => col.children ? columnasPlanas(col.children) : col);
    };
    const leafColumnas = columnasPlanas(columnas);
    data.forEach((item) => {
      const rowData = worksheet.addRow(
        leafColumnas.map((col:any) => {
          const value = item[col.field || ""];
          if (col.translate) {
            return this.translate.instant(value);
          }
          return value;
        })
      );

      // aplicar alineación por columna
      rowData.eachCell((cell:any, colNumber:number) => {
        const config = leafColumnas[colNumber - 1]; // la columna actual
        cell.alignment = { 
          horizontal: config.align || 'left', 
          vertical: 'middle', 
          wrapText: true 
        };
      });
    });
    // =====================
    // 3) Ajustar anchos
    // =====================
    worksheet.columns.forEach((col:any) => {
      let maxLength = 10;
      col.eachCell({includeEmpty:true},(cell:any) => {
        const len = cell.value ? cell.value.toString().length : 0;
        maxLength = Math.max(maxLength, len + 5);
      });
      col.width = maxLength;
    });
    // =====================
    // 4) Descargar archivo
    // =====================
    const buffer = await workbook.xlsx.writeBuffer();
    fs.saveAs(new Blob([buffer]), nombre_documento);
  }

  descarga_xlsx_documento_old(tabla_id:any,hoja:any,nombre_documento:any){ 
    setTimeout(async () => {
      const tabla = document.getElementById(tabla_id);
      const tablaClon = tabla?.cloneNode(true) as HTMLElement;

      if (!tablaClon) return;

      // remover botones, iconos y columnas no deseadas
      tablaClon.querySelectorAll(
        'button, a, i, svg, .pi, .p-button, th.ultimo, td.ultimo, td.img_dat').forEach((el: any) => el.remove());

      // limpiar innerHTML de celdas
      tablaClon.querySelectorAll('td, th').forEach((celda: any) => {
        celda.innerHTML = celda.innerText.trim();
      });

      const workbook = new Workbook();
      const worksheet = workbook.addWorksheet(hoja);

      const filas = tablaClon.querySelectorAll('tr');
      const columnWidths: number[] = [];

      filas.forEach((fila, filaIndex) => {
        let colIndex = 1;
        const celdas = fila.querySelectorAll('th, td');

        celdas.forEach((celda: any) => {
          const texto = celda.innerText.trim();
          const colspan = parseInt(celda.getAttribute('colspan') || '1', 10);
          const rowspan = parseInt(celda.getAttribute('rowspan') || '1', 10);

          const cell = worksheet.getCell(filaIndex + 1, colIndex);
          cell.value = texto;

          // alinear números a la derecha
          if (celda.classList.contains('td_importes')) {
            cell.alignment = { horizontal: 'right' };
          }

          // aplicar merge si hay colspan/rowspan
          if (colspan > 1 || rowspan > 1) {
            worksheet.mergeCells(
              filaIndex + 1,
              colIndex,
              filaIndex + rowspan,
              colIndex + colspan - 1
            );
          }

          // calcular ancho de columna
          const textLength = texto.length;
          for (let i = 0; i < colspan; i++) {
            const currentCol = colIndex + i - 1;
            columnWidths[currentCol] = Math.max(columnWidths[currentCol] || 10, textLength + 5);
          }

          colIndex += colspan;
        });
      });

      // aplicar ancho automático
      worksheet.columns = columnWidths.map((w) => ({ width: w }));

      // primera fila en negritas
      worksheet.getRow(1).font = { bold: true };

      const buffer = await workbook.xlsx.writeBuffer();
      fs.saveAs(new Blob([buffer]), nombre_documento);
    });
  }

  async descargar_plantilla_nomina(){
    const work_book = new ExcelJS.Workbook();
    const work_sheet = work_book.addWorksheet('PlantillaNomina');
    const encabezados = [
      "CLAVE",	
      "REGISTRO PATRONAL DEL IMSS",
      "NOMBRE DEL TRABAJADOR",
      "PERIODICIDAD",
      "PERIODO DE PAGO (INICIO)",
      "PERIODO DE PAGO (FIN)",
      "MONEDA",
      "NSS",
      "RFC",
      "CURP",

      "FECHA DE ALTA",
      "DEPARTAMENTO",
      "PUESTO",
      "TIPO DE SALARIO",
      "SALARIO DIARIO",
      "SDI",
      "DÍAS TRABAJADOS",
      "FALTAS",
      "SUELDO",
      "HORAS EXTRAS DOBLES",
      "AGUINALDO",
      "HORAS EXTRAS TRIPLES",
      "VACACIONES",
      "PRIMA VACACIONAL",
      "REPARTO DE UTILIDADES",
      "DESPENSA*",
      "PREMIOS DE ASISTENCIA",	
      "PREMIOS DE PUNTUALIDAD",	
      "PRIMA DOMINICAL",
      "BNO EXTRA X COMISION OTRO EDO",	
      "INDEMNIZACION",
      "PRIMA DE ANTIGUEDAD",	
      "ISR AJUSTADO POR SUBSIDIO",	
      "ISR",
      "IMSS",
      "CREDITO FONACOT",
      "CREDITO INFONAVIT",
      "SUBSIDIO PARA EL EMPLEO",
      "SUBS. PARA EL EMPLEO APLICADO",
      "OTRAS PERCEPCIONES",
      "TOTAL PERCEPCIONES",
      "OTRAS DEDUCCIONES",
      "TOTAL DEDUCCIONES",
      "TOTAL EFECTIVO",
      "TOTAL EN ESPECIE",
      
      "NETO PAGADO",
      "SALARIO POR HORA",
      "HORAS POR DIA",
      "JORNADA",
      "U.T. LABORADAS"
    ];

    //agregar encabezados al documento
    work_sheet.addRow(encabezados.map(e => e ?? ""));

    //formato en encabezados
    encabezados.forEach((h,i) => {
      const celda = work_sheet.getCell(1,i + 1);
      celda.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      
      celda.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1F4E78' }  // Azul corporativo
      };

      celda.alignment = {vertical: 'middle', horizontal: 'center'};

      work_sheet.getColumn(i + 1).width = 22;
      
    });

    //bloquear encabezados
    work_sheet.views = [{state:'frozen',ySplit:1}];
    
    //generar documento
    const buffer = await work_book.xlsx.writeBuffer();
    fs.saveAs(new Blob([buffer]), 'plantilla_nomina.xlsx');
    console.log("Columnas con formato:", work_sheet.columns.length);
  }
  
}
