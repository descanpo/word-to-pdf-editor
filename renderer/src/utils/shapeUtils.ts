export type ShapeType = 'rectangle' | 'circle' | 'line' | 'arrow';

export interface Shape {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  strokeWidth: number;
  fill?: string;
}

export function createShape(
  type: ShapeType,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string = '#000000',
  strokeWidth: number = 2,
  fill?: string
): Shape {
  return {
    id: Math.random().toString(36).substring(7),
    type,
    x,
    y,
    width,
    height,
    color,
    strokeWidth,
    fill,
  };
}

export function shapeToSVG(shape: Shape): string {
  const { type, x, y, width, height, color, strokeWidth, fill } = shape;
  
  let svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;
  
  switch (type) {
    case 'rectangle':
      svg += `<rect x="0" y="0" width="${width}" height="${height}" stroke="${color}" stroke-width="${strokeWidth}" ${fill ? `fill="${fill}"` : 'fill="none"'}/>`;
      break;
    case 'circle':
      const radius = Math.min(width, height) / 2;
      svg += `<circle cx="${width / 2}" cy="${height / 2}" r="${radius}" stroke="${color}" stroke-width="${strokeWidth}" ${fill ? `fill="${fill}"` : 'fill="none"'}/>`;
      break;
    case 'line':
      svg += `<line x1="0" y1="0" x2="${width}" y2="${height}" stroke="${color}" stroke-width="${strokeWidth}"/>`;
      break;
    case 'arrow':
      svg += `<line x1="0" y1="${height / 2}" x2="${width - 10}" y2="${height / 2}" stroke="${color}" stroke-width="${strokeWidth}"/>`;
      svg += `<polygon points="${width - 10},${height / 2 - 5} ${width},${height / 2} ${width - 10},${height / 2 + 5}" fill="${color}"/>`;
      break;
  }
  
  svg += '</svg>';
  return svg;
}

