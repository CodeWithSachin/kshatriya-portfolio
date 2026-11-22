import { Pipe, PipeTransform } from '@angular/core';

export interface TextSegment {
  text: string;
  /** Position among the accented phrases, or -1 for plain text. */
  accent: number;
}

/**
 * Splits copy on *asterisks* into plain and accented segments, so editable
 * text can carry emphasis without the template ever binding HTML.
 *
 *   'Based in *Bengaluru*.' → [plain 'Based in ', accent 'Bengaluru', plain '.']
 */
@Pipe({ name: 'accent' })
export class AccentPipe implements PipeTransform {
  transform(value: string): TextSegment[] {
    let accents = 0;
    return value
      .split('*')
      .map((text, index) => ({ text, accent: index % 2 === 1 ? accents++ : -1 }))
      .filter((segment) => segment.text.length > 0);
  }
}
