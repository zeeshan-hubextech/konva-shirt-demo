export interface TextLayer {
    id: string;
    text: string;
    x: number;
    y: number;
    fontSize: number;
    fontFamily: string;
    fill: string;
    rotation: number;
    align: 'left' | 'center' | 'right';
    fontStyle: string; // 'normal', 'italic', 'bold', 'bold italic'
    textDecoration: string; // '', 'underline', 'line-through'
    letterSpacing: number;
    lineHeight: number;
    strokeWidth: number;
    stroke: string;
    scaleX: number;
    scaleY: number;
}
